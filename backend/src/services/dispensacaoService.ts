import { pool } from "../config/db.js";

import * as repository from "../repositories/dispensacaoRepository.js";

import type {
  DadosDispensacao,
  DadosDispensacaoLegado,
} from "../domain/types.js";

import * as logsService from "./logsService.js";

type DadosDispensacaoEntrada =
  | DadosDispensacao
  | DadosDispensacaoLegado;

interface ItemNormalizado {
  itemPrescricaoId: number;
  medicamentoId: number | null;
  quantidade: number;
}

interface DadosNormalizados {
  prescricaoId: number;
  pacienteId: number | null;
  leito: string;
  itens: ItemNormalizado[];
}

interface DispensacaoRow {
  id: number;
  prescricao_id: number;
  leito: string;
  valor_total: number;
  criado_em: string | Date;
}

function criarErro(mensagem: string, statusCode: number) {
  return Object.assign(new Error(mensagem), { statusCode });
}

function normalizarDados(dados: DadosDispensacaoEntrada): DadosNormalizados {
  if ("prescricao_id" in dados) {
    return {
      prescricaoId: dados.prescricao_id,
      pacienteId: dados.paciente_id ?? null,
      leito: dados.leito?.trim() ?? "",
      itens: dados.medicamentos.map((item) => ({
        itemPrescricaoId: item.item_prescricao_id,
        medicamentoId: item.medicamento_id ?? null,
        quantidade: item.quantidade,
      })),
    };
  }

  return {
    prescricaoId: dados.prescricaoId,
    pacienteId: dados.pacienteId,
    leito: dados.leito.trim(),
    itens: dados.itens.map((item) => ({
      itemPrescricaoId: item.itemPrescricaoId,
      medicamentoId: item.medicamentoId,
      quantidade: item.quantidade,
    })),
  };
}

function validarDados(dados: DadosNormalizados): void {
  if (
    !Number.isInteger(dados.prescricaoId) ||
    dados.prescricaoId <= 0 ||
    !Array.isArray(dados.itens) ||
    dados.itens.length === 0 ||
    dados.leito.length > 30
  ) {
    throw criarErro(
      "Informe uma prescrição válida e os medicamentos.",
      400,
    );
  }

  if (
    dados.pacienteId !== null &&
    (!Number.isInteger(dados.pacienteId) || dados.pacienteId <= 0)
  ) {
    throw criarErro("Paciente inválido.", 400);
  }

  const ids = new Set<number>();

  for (const item of dados.itens) {
    if (
      !Number.isInteger(item.itemPrescricaoId) ||
      item.itemPrescricaoId <= 0 ||
      (item.medicamentoId !== null &&
        (!Number.isInteger(item.medicamentoId) ||
          item.medicamentoId <= 0)) ||
      !Number.isInteger(item.quantidade) ||
      item.quantidade <= 0 ||
      ids.has(item.itemPrescricaoId)
    ) {
      throw criarErro(
        "Informe itens e quantidades válidas, sem duplicações.",
        400,
      );
    }

    ids.add(item.itemPrescricaoId);
  }
}

function criadoEmIso(valor: string | Date): string {
  return valor instanceof Date
    ? valor.toISOString()
    : new Date(valor).toISOString();
}

// Listar dispensações
export async function listarDispensacoes() {
  return repository.listarDispensacoes();
}

// Realizar dispensação
export async function realizarDispensacao(
  dados: DadosDispensacaoEntrada,
  usuarioId: number | null,
  idempotencyKey?: string,
) {
  const dadosNormalizados = normalizarDados(dados);
  validarDados(dadosNormalizados);

  const chaveIdempotencia = idempotencyKey?.trim() ?? "";

  if (
    !chaveIdempotencia ||
    chaveIdempotencia.length > 64
  ) {
    throw criarErro(
      "Informe uma chave de idempotência válida.",
      400,
    );
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query(
      "SELECT pg_advisory_xact_lock(hashtext($1))",
      [chaveIdempotencia],
    );

    const existente =
      await repository.buscarDispensacaoPorChave(
        client,
        chaveIdempotencia,
      );

    if (existente.rows.length > 0) {
      await client.query("COMMIT");
      const registro = existente.rows[0];

      return {
        mensagem: "Dispensação já registrada.",
        id: registro.id,
        prescricaoId: registro.prescricao_id,
        pacienteId: registro.paciente_id,
        pacienteNome: registro.paciente_nome,
        leito: registro.leito,
        valorTotal: Number(registro.valor_total),
        criadoEm: criadoEmIso(registro.criado_em),
        itens: registro.itens,
        status_prescricao: registro.status_prescricao,
      };
    }

    // Buscar prescrição e bloquear alterações concorrentes
    const prescricao = await repository.buscarPrescricao(
      client,
      dadosNormalizados.prescricaoId,
    );

    if (prescricao.rows.length === 0) {
      throw Object.assign(new Error("Prescrição não encontrada."), {
        statusCode: 404,
      });
    }

    const registroPrescricao = prescricao.rows[0];

    if (
      registroPrescricao.status === "dispensada" ||
      registroPrescricao.status === "cancelada"
    ) {
      throw criarErro(
        "Esta prescrição não está disponível para dispensação.",
        400,
      );
    }

    const pacienteId =
      dadosNormalizados.pacienteId ?? registroPrescricao.paciente_id;
    const leito =
      dadosNormalizados.leito ||
      registroPrescricao.leito_identificacao ||
      "";

    if (
      !pacienteId ||
      !registroPrescricao.paciente_id ||
      pacienteId !== registroPrescricao.paciente_id
    ) {
      throw criarErro(
        "Paciente não corresponde à prescrição.",
        400,
      );
    }

    if (
      !leito ||
      (registroPrescricao.leito_identificacao &&
        leito !== registroPrescricao.leito_identificacao)
    ) {
      throw criarErro("Leito não corresponde à prescrição.", 400);
    }

    // Buscar itens prescritos e quantidades já dispensadas
    const itensPrescritos = await repository.buscarItensPrescritos(
      client,
      dadosNormalizados.prescricaoId,
    );

    if (itensPrescritos.rows.length === 0) {
      throw Object.assign(
        new Error("Esta prescrição não possui medicamentos."),
        { statusCode: 400 },
      );
    }

    let valorTotalCentavos = 0;

    // Validar cada item selecionado
    for (const item of dadosNormalizados.itens) {
      const prescrito = itensPrescritos.rows.find(
        (produto) =>
          produto.item_prescricao_id === item.itemPrescricaoId,
      );

      if (!prescrito) {
        throw criarErro(
          "Item não pertence a esta prescrição.",
          400,
        );
      }

      if (
        item.medicamentoId !== null &&
        item.medicamentoId !== prescrito.medicamento_id
      ) {
        throw criarErro(
          "Medicamento não corresponde ao item da prescrição.",
          400,
        );
      }

      const quantidadeRestante =
        Number(prescrito.quantidade_prescrita) -
        Number(prescrito.quantidade_dispensada);

      if (item.quantidade > quantidadeRestante) {
        throw criarErro(
          `Quantidade excede o restante prescrito de ${prescrito.nome}.`,
          400,
        );
      }

      if (Number(prescrito.estoque) < item.quantidade) {
        throw criarErro(
          `Estoque insuficiente para ${prescrito.nome}.`,
          400,
        );
      }

      if (prescrito.vencido) {
        throw criarErro(
          `Medicamento vencido: ${prescrito.nome}.`,
          400,
        );
      }

      valorTotalCentavos +=
        Math.round(Number(prescrito.preco) * 100) * item.quantidade;
    }

    const valorTotal = valorTotalCentavos / 100;

    // Criar registro da dispensação
    const novaDispensacao = await client.query<DispensacaoRow>(
      `INSERT INTO dispensacoes
        (prescricao_id, usuario_id, leito, valor_total,
         idempotency_key)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        dadosNormalizados.prescricaoId,
        usuarioId,
        leito,
        valorTotal,
        chaveIdempotencia,
      ],
    );

    const dispensacaoId = novaDispensacao.rows[0].id;

    // Registrar itens e atualizar estoque
    for (const item of dadosNormalizados.itens) {
      const prescrito = itensPrescritos.rows.find(
        (produto) =>
          produto.item_prescricao_id === item.itemPrescricaoId,
      )!;

      await client.query(
        `INSERT INTO itens_dispensacao
          (dispensacao_id, item_prescricao_id, medicamento_id,
           quantidade, preco_unitario)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          dispensacaoId,
          item.itemPrescricaoId,
          prescrito.medicamento_id,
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
        throw criarErro(
          `Não foi possível atualizar o estoque de ${prescrito.nome}.`,
          409,
        );
      }
    }

    // Verificar se todos os itens foram dispensados
    const dispensacaoCompleta = itensPrescritos.rows.every((produto) => {
      const itemSelecionado = dadosNormalizados.itens.find(
        (item) =>
          item.itemPrescricaoId === produto.item_prescricao_id,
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
      [novoStatus, dadosNormalizados.prescricaoId],
    );

    // Registrar auditoria da dispensação
    await logsService.registrarLogComClient(client, {
      usuario_id: usuarioId,
      acao: "DISPENSAR",
      entidade: "dispensacao",
      entidade_id: dispensacaoId,
      detalhes: {
        prescricao_id: dadosNormalizados.prescricaoId,
        quantidade_itens: dadosNormalizados.itens.length,
        medicamentos: dadosNormalizados.itens.map((item) => ({
          item_prescricao_id: item.itemPrescricaoId,
          quantidade: item.quantidade,
        })),
        valor_total: valorTotal,
        status_prescricao: novoStatus,
      },
    });

    await client.query("COMMIT");

    const itensResposta = dadosNormalizados.itens.map((item) => {
      const prescrito = itensPrescritos.rows.find(
        (produto) =>
          produto.item_prescricao_id === item.itemPrescricaoId,
      )!;
      const precoUnitario = Number(prescrito.preco);

      return {
        itemPrescricaoId: item.itemPrescricaoId,
        medicamentoId: prescrito.medicamento_id,
        nome: prescrito.nome,
        lote: prescrito.lote,
        quantidade: item.quantidade,
        precoUnitario,
        subtotal:
          (Math.round(precoUnitario * 100) * item.quantidade) / 100,
      };
    });

    const registro = novaDispensacao.rows[0];

    return {
      mensagem: dispensacaoCompleta
        ? "Prescrição totalmente dispensada."
        : "Dispensação parcial realizada com sucesso.",
      id: registro.id,
      prescricaoId: dadosNormalizados.prescricaoId,
      pacienteId,
      ...(registroPrescricao.paciente_nome
        ? { pacienteNome: registroPrescricao.paciente_nome }
        : {}),
      leito,
      valorTotal,
      criadoEm: criadoEmIso(registro.criado_em),
      itens: itensResposta,
      status_prescricao: novoStatus,
    };
  } catch (erro) {
    await client.query("ROLLBACK");

    throw erro;
  } finally {
    client.release();
  }
}
