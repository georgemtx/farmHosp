import * as repository from "../repositories/medicamentoRepository.js";

export async function listarMedicamentos() {
  return repository.listarMedicamentos();
}

export async function cadastrarMedicamento(dados: {
  nome: string;
  lote: string;
  validade: string;
  preco: number;
  estoque: number;
}) {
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

  return repository.cadastrarMedicamento({
    ...dados,
    nome: nome.trim(),
    lote: lote.trim(),
  });
}
