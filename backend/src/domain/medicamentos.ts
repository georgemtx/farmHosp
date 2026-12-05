import { error } from "node:console";

export class Medicamento {
  id: number;
  nome: string;
  lote: string;
  validade: string;
  preco: number;
  estoque: number;

  constructor(
    id: number,
    nome: string,
    lote: string,
    validade: string,
    preco: number,
    estoque: number,
  ) {
    this.id = id;
    this.nome = nome;
    this.lote = lote;
    this.validade = validade;
    this.preco = preco;
    this.estoque = estoque;
  }

  verificarValidade(): boolean {
    const hoje = new Date();

    const dataValidade = new Date(this.validade);

    return dataValidade >= hoje;
  }

  baixarEstoque(quantidade: number): void {
    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      throw new Error(
        "A quantidade deve ser um número inteiro maior que zero.",
      );
    }
    if (!this.verificarValidade()) {
      throw new Error("Medicamento vencido. Dispensação não permitida.");
    }
    if (quantidade > this.estoque) {
      throw new Error("Estoque insuficiente.");
    }
    this.estoque -= quantidade;
  }
}
