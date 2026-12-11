import type {
  Medicamento as MedicamentoData,
  MedicamentoStatus
} from "../types/medicamento.types";

export class Medicamento {
  private readonly dados: MedicamentoData;

  constructor(dados: MedicamentoData) {
    this.dados = dados;
  }

  get id(): number {
    return this.dados.id;
  }

  get estoque(): number {
    return this.dados.estoque;
  }

  estaVencido(): boolean {
    const hoje = new Date();

    const dataAtual = [
      hoje.getFullYear(),
      String(hoje.getMonth() + 1).padStart(2, "0"),
      String(hoje.getDate()).padStart(2, "0")
    ].join("-");

    return this.dados.validade.slice(0, 10) < dataAtual;
  }

  getStatus(): MedicamentoStatus {
    if (this.estaVencido()) {
      return "VENCIDO";
    }

    if (this.estoque === 0) {
      return "SEM_ESTOQUE";
    }

    if (this.estoque <= 10) {
      return "ESTOQUE_BAIXO";
    }

    return "DISPONIVEL";
  }

  podeDispensar(quantidade: number): boolean {
    return (
      Number.isInteger(quantidade) &&
      quantidade > 0 &&
      !this.estaVencido() &&
      quantidade <= this.estoque
    );
  }

  baixarEstoque(quantidade: number): void {
    if (!this.podeDispensar(quantidade)) {
      throw new Error(
        "Estoque insuficiente, quantidade inválida ou medicamento vencido."
      );
    }

    this.dados.estoque -= quantidade;
  }

  toJSON(): MedicamentoData {
    return {
      ...this.dados,
      status: this.getStatus()
    };
  }
}



