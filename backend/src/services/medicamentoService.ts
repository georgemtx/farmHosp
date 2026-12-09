import * as repository from "../repositories/medicamentoRepository.js";

import * as logsService from "./logsService.js";

// Listar medicamentos
export async function listarMedicamentos() {
  return repository.listarMedicamentos();
}

// Cadastrar medicamento
export async function cadastrarMedicamento(
  dados: {
    nome: string;
    lote: string;
    validade: string;
    preco: number;
    estoque: number;
  },
  usuarioId: number | null,
) {
  const { nome, lote, validade, preco, estoque } = dados;

  // Validar os dados recebidos
  if (
    typeof nome !== "string" ||
    !nome.trim() ||
    typeof lote !== "string" ||
    !lote.trim() ||
    typeof validade !== "string" ||
    !validade.trim() ||
    typeof preco !== "number" ||
    !Number.isFinite(preco) ||
    preco < 0 ||
    !Number.isInteger(estoque) ||
    estoque < 0
  ) {
    throw Object.assign(new Error("Informe todos os campos corretamente."), {
      statusCode: 400,
    });
  }

  // Cadastrar medicamento
  const medicamento = await repository.cadastrarMedicamento({
    ...dados,
    nome: nome.trim(),
    lote: lote.trim(),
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
