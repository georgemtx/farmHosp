import { error } from "node:console";

class Medicamento {
  id: string;
  nome: string;
  lote: string;
  validade: string;
  preco: number;
  estoque: number;

  constructor(
    id: string,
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

  baixarEstoque(quantidade: number): void {
    if (quantidade < 0) {
      throw new Error("A quantidade tem que ser maior que zero.");
    }
    if (quantidade > this.estoque) {
      throw new Error("Estoque insuficiente.");
    }
    this.estoque -= quantidade;
  }
}
