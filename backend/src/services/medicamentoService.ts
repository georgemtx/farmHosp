import * as repository from "../repositories/medicamentoRepository.js";
import * as logsService from "./logsService.js";

export async function listarMedicamentos() {
  return repository.listarMedicamentos();
}

export async function cadastrarMedicamento(
  dados: {
    nome: string;
    lote: string;
    validade: string;
    preco: number;
    estoque: number;
  },
  usuarioId: number,
) {
  const { nome, lote, validade, preco, estoque } = dados;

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

  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    throw Object.assign(new Error("Usuário responsável inválido."), {
      statusCode: 400,
    });
  }

  const medicamento = await repository.cadastrarMedicamento({
    ...dados,
    nome: nome.trim(),
    lote: lote.trim(),
  });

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
