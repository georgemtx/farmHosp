import { pool } from "../config/db.js";

import * as repository from "../repositories/dispensacaoRepository.js";

import type { DadosDispensacao } from "../domain/types.js";

import * as logsService from "./logsService.js";

// Listar dispensações
export async function listarDispensacoes() {
  return repository.listarDispensacoes();
}

// Realizar dispensação
export async function realizarDispensacao(
  dados: DadosDispensacao,
  usuarioId: number,
) {
  const { prescricao_id, medicamentos } = dados;

  // Validar os dados recebidos
  if (
    !Number.isInteger(prescricao_id) ||
    prescricao_id <= 0 ||
    !Number.isInteger(usuarioId) ||
    usuarioId <= 0 ||
    !Array.isArray(medicamentos) ||
    medicamentos.length === 0
  ) {
    throw Object.assign(
      new Error("Informe uma prescrição e os medicamentos."),
      { statusCode: 400 },
    );
  }

  const ids = new Set<number>();

  // Validar itens e quantidades
  for (const item of medicamentos) {
    if (
      !item ||
      !Number.isInteger(item.item_prescricao_id) ||
      item.item_prescricao_id <= 0 ||
      !Number.isInteger(item.quantidade) ||
      item.quantidade <= 0 ||
      ids.has(item.item_prescricao_id)
    ) {
      throw Object.assign(
        new Error("Informe itens e quantidades válidas, sem duplicações."),
        { statusCode: 400 },
      );
    }

    ids.add(item.item_prescricao_id);
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Buscar prescrição e bloquear alterações concorrentes
    const prescricao = await repository.buscarPrescricao(client, prescricao_id);

    if (prescricao.rows.length === 0) {
      throw Object.assign(new Error("Prescrição não encontrada."), {
        statusCode: 404,
      });
    }

    if (prescricao.rows[0].status === "dispensada") {
      throw Object.assign(
        new Error("Esta prescrição já foi totalmente dispensada."),
        { statusCode: 400 },
      );
    }

    // Buscar itens prescritos e quantidades já dispensadas
    const itensPrescritos = await repository.buscarItensPrescritos(
      client,
      prescricao_id,
    );

    if (itensPrescritos.rows.length === 0) {
      throw Object.assign(
        new Error("Esta prescrição não possui medicamentos."),
        { statusCode: 400 },
      );
    }

    let valorTotal = 0;

    // Validar cada item selecionado
    for (const item of medicamentos) {
      const prescrito = itensPrescritos.rows.find(
        (produto) => produto.item_prescricao_id === item.item_prescricao_id,
      );

      if (!prescrito) {
        throw Object.assign(new Error("Item não pertence a esta prescrição."), {
          statusCode: 400,
        });
      }

      const quantidadeRestante =
        Number(prescrito.quantidade_prescrita) -
        Number(prescrito.quantidade_dispensada);

      if (item.quantidade > quantidadeRestante) {
        throw Object.assign(
          new Error(
            `Quantidade excede o restante prescrito de ${prescrito.nome}.`,
          ),
          { statusCode: 400 },
        );
      }

      if (Number(prescrito.estoque) < item.quantidade) {
        throw Object.assign(
          new Error(`Estoque insuficiente para ${prescrito.nome}.`),
          { statusCode: 400 },
        );
      }

      if (prescrito.vencido) {
        throw Object.assign(
          new Error(`Medicamento vencido: ${prescrito.nome}.`),
          { statusCode: 400 },
        );
      }

      valorTotal += Number(prescrito.preco) * item.quantidade;
    }

    // Criar registro da dispensação
    const novaDispensacao = await client.query(
      `INSERT INTO dispensacoes
        (prescricao_id, usuario_id, valor_total)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [prescricao_id, usuarioId, valorTotal],
    );

    const dispensacaoId = novaDispensacao.rows[0].id;

    // Registrar itens e atualizar estoque
    for (const item of medicamentos) {
      const prescrito = itensPrescritos.rows.find(
        (produto) => produto.item_prescricao_id === item.item_prescricao_id,
      )!;

      await client.query(
        `INSERT INTO itens_dispensacao
          (dispensacao_id, item_prescricao_id, quantidade, preco_unitario)
         VALUES ($1, $2, $3, $4)`,
        [
          dispensacaoId,
          item.item_prescricao_id,
          item.quantidade,
          prescrito.preco,
        ],
      );

      const estoqueAtualizado = await client.query(
        `UPDATE medicamentos
         SET estoque = estoque - $1
         WHERE id = $2 AND estoque >= $1`,
        [item.quantidade, prescrito.medicamento_id],
      );

      if (estoqueAtualizado.rowCount !== 1) {
        throw Object.assign(
          new Error(
            `Não foi possível atualizar o estoque de ${prescrito.nome}.`,
          ),
          { statusCode: 409 },
        );
      }
    }

    // Verificar se todos os itens foram dispensados
    const dispensacaoCompleta = itensPrescritos.rows.every((produto) => {
      const itemSelecionado = medicamentos.find(
        (item) => item.item_prescricao_id === produto.item_prescricao_id,
      );

      const quantidadeAtual =
        Number(produto.quantidade_dispensada) +
        (itemSelecionado?.quantidade ?? 0);

      return quantidadeAtual >= Number(produto.quantidade_prescrita);
    });

    const novoStatus = dispensacaoCompleta ? "dispensada" : "parcial";

    // Atualizar status da prescrição
    await client.query(
      `UPDATE prescricoes
       SET status = $1
       WHERE id = $2`,
      [novoStatus, prescricao_id],
    );

    // Registrar auditoria da dispensação
    await logsService.registrarLogComClient(client, {
      usuario_id: usuarioId,
      acao: "DISPENSAR",
      entidade: "dispensacao",
      entidade_id: dispensacaoId,
      detalhes: {
        prescricao_id,
        quantidade_itens: medicamentos.length,
        medicamentos: medicamentos.map((item) => ({
          item_prescricao_id: item.item_prescricao_id,
          quantidade: item.quantidade,
        })),
        valor_total: valorTotal,
        status_prescricao: novoStatus,
      },
    });

    await client.query("COMMIT");

    return {
      mensagem: dispensacaoCompleta
        ? "Prescrição totalmente dispensada."
        : "Dispensação parcial realizada com sucesso.",

      dispensacao: novaDispensacao.rows[0],

      status_prescricao: novoStatus,
    };
  } catch (erro) {
    await client.query("ROLLBACK");

    throw erro;
  } finally {
    client.release();
  }
}
