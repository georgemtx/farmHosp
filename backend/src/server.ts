import express from "express";
//import cors from "cors";
import { pool } from "./config/db.js";

const app = express();

//app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// LISTAR MEDICAMENTOS
app.get("/api/medicamentos", async (req, res) => {
  try {
    const resultado = await pool.query(
      "SELECT * FROM medicamentos ORDER BY nome",
    );

    res.json(resultado.rows);
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao buscar medicamentos.",
    });
  }
});

// CADASTRAR MEDICAMENTO
app.post("/api/medicamentos", async (req, res) => {
  const { nome, lote, validade, preco, estoque } = req.body;

  if (
    typeof nome !== "string" ||
    !nome.trim() ||
    typeof lote !== "string" ||
    !lote.trim() ||
    !validade ||
    typeof preco !== "number" ||
    preco < 0 ||
    !Number.isInteger(estoque) ||
    estoque < 0
  ) {
    return res.status(400).json({
      erro: "Informe todos os campos corretamente.",
    });
  }

  try {
    const resultado = await pool.query(
      `INSERT INTO medicamentos
       (nome, lote, validade, preco, estoque)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [nome, lote, validade, preco, estoque],
    );

    res.status(201).json(resultado.rows[0]);
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao cadastrar medicamento.",
    });
  }
});

// LISTAR PRESCRIÇÕES PENDENTES E PARCIAIS
app.get("/api/prescricoes", async (req, res) => {
  try {
    const prescricoes = await pool.query(
      `SELECT * FROM prescricoes
       WHERE status IN ('pendente', 'parcial')
       ORDER BY criado_em`,
    );

    const resultado = [];

    for (const prescricao of prescricoes.rows) {
      const itens = await pool.query(
        `SELECT
          ip.medicamento_id,
          ip.quantidade AS quantidade_prescrita,
          COALESCE(
            (
              SELECT SUM(idisp.quantidade)
              FROM itens_dispensacao idisp
              INNER JOIN dispensacoes d
              ON d.id = idisp.dispensacao_id
              WHERE d.prescricao_id = ip.prescricao_id
              AND idisp.medicamento_id = ip.medicamento_id
            ), 0
          ) AS quantidade_dispensada,
          (
            ip.quantidade - COALESCE(
              (
                SELECT SUM(idisp.quantidade)
                FROM itens_dispensacao idisp
                INNER JOIN dispensacoes d
                ON d.id = idisp.dispensacao_id
                WHERE d.prescricao_id = ip.prescricao_id
                AND idisp.medicamento_id = ip.medicamento_id
              ), 0
            )
          ) AS quantidade_restante,
          m.nome,
          m.lote,
          m.validade,
          m.preco,
          m.estoque
         FROM itens_prescricao ip
         INNER JOIN medicamentos m
         ON ip.medicamento_id = m.id
         WHERE ip.prescricao_id = $1`,
        [prescricao.id],
      );

      resultado.push({
        ...prescricao,
        medicamentos: itens.rows,
      });
    }

    res.json(resultado);
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao buscar prescrições.",
    });
  }
});

// LISTAR HISTÓRICO DE DISPENSAÇÕES
app.get("/api/dispensacoes", async (req, res) => {
  try {
    const resultado = await pool.query(
      `SELECT
        d.id,
        d.prescricao_id,
        d.leito,
        d.valor_total,
        d.criado_em,
        COUNT(i.id) AS total_itens
       FROM dispensacoes d
       LEFT JOIN itens_dispensacao i
       ON d.id = i.dispensacao_id
       GROUP BY d.id
       ORDER BY d.criado_em DESC`,
    );

    res.json(resultado.rows);
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao buscar histórico.",
    });
  }
});

// FINALIZAR DISPENSAÇÃO

app.post("/api/dispensacoes", async (req, res) => {
  const { prescricao_id, medicamentos } = req.body;

  if (
    !Number.isInteger(prescricao_id) ||
    prescricao_id <= 0 ||
    !Array.isArray(medicamentos) ||
    medicamentos.length === 0
  ) {
    return res.status(400).json({
      erro: "Informe uma prescrição e os medicamentos.",
    });
  }

  // Validar os dados recebidos
  const ids = new Set<number>();

  for (const item of medicamentos) {
    if (
      !Number.isInteger(item.medicamento_id) ||
      item.medicamento_id <= 0 ||
      !Number.isInteger(item.quantidade) ||
      item.quantidade <= 0 ||
      ids.has(item.medicamento_id)
    ) {
      return res.status(400).json({
        erro: "Informe medicamentos e quantidades válidas, sem duplicações.",
      });
    }

    ids.add(item.medicamento_id);
  }

  const client = await pool.connect();

  let transacaoIniciada = false;

  try {
    await client.query("BEGIN");
    transacaoIniciada = true;

    // Buscar prescrição
    const prescricao = await client.query(
      `SELECT * FROM prescricoes
       WHERE id = $1
       FOR UPDATE`,
      [prescricao_id],
    );

    if (prescricao.rows.length === 0) {
      await client.query("ROLLBACK");
      transacaoIniciada = false;

      return res.status(404).json({
        erro: "Prescrição não encontrada.",
      });
    }

    if (prescricao.rows[0].status === "dispensada") {
      await client.query("ROLLBACK");
      transacaoIniciada = false;

      return res.status(400).json({
        erro: "Esta prescrição já foi totalmente dispensada.",
      });
    }

    // Buscar itens prescritos e quantidades já dispensadas
    const itensPrescritos = await client.query(
      `SELECT
        ip.medicamento_id,
        ip.quantidade AS quantidade_prescrita,
        COALESCE(
          (
            SELECT SUM(idisp.quantidade)
            FROM itens_dispensacao idisp
            INNER JOIN dispensacoes d
            ON d.id = idisp.dispensacao_id
            WHERE d.prescricao_id = ip.prescricao_id
            AND idisp.medicamento_id = ip.medicamento_id
          ), 0
        ) AS quantidade_dispensada,
        m.nome,
        m.preco,
        m.estoque,
        m.validade
       FROM itens_prescricao ip
       INNER JOIN medicamentos m
       ON ip.medicamento_id = m.id
       WHERE ip.prescricao_id = $1
       FOR UPDATE OF m`,
      [prescricao_id],
    );

    if (itensPrescritos.rows.length === 0) {
      await client.query("ROLLBACK");
      transacaoIniciada = false;

      return res.status(400).json({
        erro: "Esta prescrição não possui medicamentos.",
      });
    }

    // Validar os medicamentos selecionados
    let valorTotal = 0;

    for (const item of medicamentos) {
      const prescrito = itensPrescritos.rows.find(
        (produto) => produto.medicamento_id === item.medicamento_id,
      );

      if (!prescrito) {
        await client.query("ROLLBACK");
        transacaoIniciada = false;

        return res.status(400).json({
          erro: "Medicamento não pertence a esta prescrição.",
        });
      }

      const quantidadeRestante =
        Number(prescrito.quantidade_prescrita) -
        Number(prescrito.quantidade_dispensada);

      if (item.quantidade > quantidadeRestante) {
        await client.query("ROLLBACK");
        transacaoIniciada = false;

        return res.status(400).json({
          erro: `Quantidade excede o restante prescrito de ${prescrito.nome}.`,
        });
      }

      if (prescrito.estoque < item.quantidade) {
        await client.query("ROLLBACK");
        transacaoIniciada = false;

        return res.status(400).json({
          erro: `Estoque insuficiente para ${prescrito.nome}.`,
        });
      }

      const hoje = new Date().toISOString().slice(0, 10);

      if (prescrito.validade < hoje) {
        await client.query("ROLLBACK");
        transacaoIniciada = false;

        return res.status(400).json({
          erro: `Medicamento vencido: ${prescrito.nome}.`,
        });
      }

      valorTotal += Number(prescrito.preco) * item.quantidade;
    }

    // Criar registro da dispensação
    const novaDispensacao = await client.query(
      `INSERT INTO dispensacoes
       (prescricao_id, leito, valor_total)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [prescricao_id, prescricao.rows[0].leito, valorTotal],
    );

    const dispensacaoId = novaDispensacao.rows[0].id;

    // Registrar os itens e atualizar o estoque
    for (const item of medicamentos) {
      const prescrito = itensPrescritos.rows.find(
        (produto) => produto.medicamento_id === item.medicamento_id,
      )!;

      await client.query(
        `INSERT INTO itens_dispensacao
         (dispensacao_id, medicamento_id, quantidade, preco_unitario)
         VALUES ($1, $2, $3, $4)`,
        [dispensacaoId, item.medicamento_id, item.quantidade, prescrito.preco],
      );

      await client.query(
        `UPDATE medicamentos
         SET estoque = estoque - $1
         WHERE id = $2`,
        [item.quantidade, item.medicamento_id],
      );
    }

    // Verificar se todos os itens foram dispensados
    const dispensacaoCompleta = itensPrescritos.rows.every((produto) => {
      const itemSelecionado = medicamentos.find(
        (item) => item.medicamento_id === produto.medicamento_id,
      );

      const quantidadeAtual =
        Number(produto.quantidade_dispensada) +
        (itemSelecionado?.quantidade ?? 0);

      return quantidadeAtual >= Number(produto.quantidade_prescrita);
    });

    const novoStatus = dispensacaoCompleta ? "dispensada" : "parcial";

    await client.query(
      `UPDATE prescricoes
       SET status = $1
       WHERE id = $2`,
      [novoStatus, prescricao_id],
    );

    await client.query("COMMIT");
    transacaoIniciada = false;

    res.status(201).json({
      mensagem: dispensacaoCompleta
        ? "Prescrição totalmente dispensada."
        : "Dispensação parcial realizada com sucesso.",
      dispensacao: novaDispensacao.rows[0],
      status_prescricao: novoStatus,
    });
  } catch (erro) {
    if (transacaoIniciada) {
      await client.query("ROLLBACK");
    }

    res.status(500).json({
      erro: "Erro ao realizar a dispensação.",
    });
  } finally {
    client.release();
  }
});

app.listen(PORT, () => {
  console.log(`API FarmaHosp disponível em http://localhost:${PORT}`);
});
