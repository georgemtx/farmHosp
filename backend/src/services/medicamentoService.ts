import * as repository from "../repositories/medicamentoRepository.js";

import * as logsService from "./logsService.js";

interface DadosMedicamento {
  nome: string;
  lote: string;
  validade: string;
  preco: number;
  estoque: number;
}

function criarErro(mensagem: string, statusCode: number) {
  return Object.assign(new Error(mensagem), { statusCode });
}

function validarDados(
  dados: DadosMedicamento,
  loteOriginal?: string,
): DadosMedicamento {
  const { nome, lote, validade, preco, estoque } = dados;

  if (
    typeof nome !== "string" ||
    !nome.trim() ||
    nome.trim().length > 80 ||
    typeof lote !== "string" ||
    !lote.trim() ||
    lote.trim().length > 20 ||
    typeof validade !== "string" ||
    !validade.trim() ||
    typeof preco !== "number" ||
    !Number.isFinite(preco) ||
    preco < 0.01 ||
    !Number.isInteger(estoque) ||
    estoque < 0
  ) {
    throw criarErro("Informe todos os campos corretamente.", 400);
  }

  const loteNormalizado = lote.trim();
  const loteAlterado = loteOriginal !== loteNormalizado;

  if (
    (loteOriginal === undefined || loteAlterado) &&
    !/^LOT\d{3}$/.test(loteNormalizado)
  ) {
    throw criarErro("O lote deve seguir o padrão LOT000.", 400);
  }

  const data = validade.trim();
  const dataValida = new Date(`${data}T00:00:00Z`);

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(data) ||
    data > "2050-12-31" ||
    !Number.isFinite(dataValida.getTime()) ||
    dataValida.toISOString().slice(0, 10) !== data
  ) {
    throw criarErro("Informe uma validade válida até 2050-12-31.", 400);
  }

  return {
    nome: nome.trim(),
    lote: loteNormalizado,
    validade: data,
    preco,
    estoque,
  };
}

// Listar medicamentos
export async function listarMedicamentos() {
  return repository.listarMedicamentos();
}

// Cadastrar medicamento
export async function cadastrarMedicamento(
  dados: DadosMedicamento,
  usuarioId: number | null,
) {
  const dadosValidados = validarDados(dados);

  // Cadastrar medicamento
  const medicamento = await repository.cadastrarMedicamento({
    ...dadosValidados,
  });

  // Registrar auditoria
  await logsService.registrarLog({
    usuario_id: usuarioId,
    acao: "CADASTRAR",
    entidade: "medicamento",
    entidade_id: medicamento.id,
    detalhes: {
      nome: medicamento.nome,
      lote: medicamento.lote,
      estoque: medicamento.estoque,
    },
  });

  return medicamento;
}

export async function atualizarMedicamento(
  id: number,
  dados: DadosMedicamento,
  usuarioId: number | null,
) {
  if (!Number.isInteger(id) || id <= 0) {
    throw criarErro("ID de medicamento inválido.", 400);
  }

  const atual = await repository.buscarMedicamentoPorId(id);

  if (!atual) {
    throw criarErro("Medicamento não encontrado.", 404);
  }

  const dadosValidados = validarDados(dados, atual.lote);
  const medicamento = await repository.atualizarMedicamento(
    id,
    dadosValidados,
  );

  await logsService.registrarLog({
    usuario_id: usuarioId,
    acao: "ATUALIZAR",
    entidade: "medicamento",
    entidade_id: medicamento.id,
    detalhes: {
      nome: medicamento.nome,
      lote: medicamento.lote,
      estoque: medicamento.estoque,
    },
  });

  return medicamento;
}
