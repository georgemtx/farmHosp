import { aberta, type PrescricaoMedica } from "../types/prescricao.types";

import type {
  Medicamento
} from "../types/medicamento.types";

import type {
  ItemCarrinho,
  CriarDispensacaoDTO
} from "../types/dispensacao.types";

export class PrescricaoDispensacao {

  private itens = new Map<number, ItemCarrinho>();

  private leito = "";
  private prescricao: PrescricaoMedica | null = null;
  private enviando = false;
  emEnvio(): boolean { return this.enviando; }
  definirEnvio(valor: boolean): void { this.enviando = valor; }
  obterPrescricao(): PrescricaoMedica | null { return this.prescricao; }
  selecionarPrescricao(p: PrescricaoMedica | null): void {
    if (this.enviando) throw new Error("Dispensação em processamento.");
    if (p && !aberta(p)) throw new Error("Prescrição indisponível.");
    if (this.prescricao?.id !== p?.id) this.itens.clear();
    else if (p) { for (const [id,item] of this.itens) { const lote=p.medicamentos.flatMap(i=>i.lotes).find(l=>l.id===id); if(lote) item.medicamento={...lote}; else this.itens.delete(id); } }
    this.prescricao = p;
    this.leito = p?.paciente.leito ?? "";
  }
  limite(m: Medicamento): number {
    const item = this.prescricao?.medicamentos.find(i => i.lotes.some(l => l.id === m.id));
    if (!item) return 0;
    const outros = this.listarItens().filter(i => i.medicamento.id !== m.id && item.lotes.some(l => l.id === i.medicamento.id)).reduce((n,i)=>n+i.quantidade,0);
    return Math.max(0, Math.min(m.estoque, item.quantidade-item.quantidadeDispensada-outros));
  }

  definirLeito(leito: string): void {
    this.leito = this.prescricao?.paciente.leito ?? leito.trim();
  }

  obterLeito(): string {
    return this.leito;
  }

  private validarMedicamento(
    medicamento: Medicamento,
    quantidade: number
  ): void {

    const hoje = new Date();

    const dataAtual = [
      hoje.getFullYear(),
      String(hoje.getMonth() + 1).padStart(2, "0"),
      String(hoje.getDate()).padStart(2, "0")
    ].join("-");

    if (
      medicamento.validade.slice(0, 10) < dataAtual ||
      medicamento.status === "VENCIDO" || medicamento.status === "SEM_ESTOQUE"
    ) {
      throw new Error(
        "Medicamento vencido ou sem estoque."
      );
    }

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      throw new Error("Quantidade inválida.");
    }

    if (quantidade > this.limite(medicamento)) {
      throw new Error(
        `Quantidade acima do estoque ou saldo prescrito para ${medicamento.nome}.`
      );
    }
  }

  adicionar(
    medicamento: Medicamento,
    quantidade = 1
  ): void {

    if (this.enviando || !this.prescricao) throw new Error("Selecione uma prescrição disponível na aba Dispensação.");
    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      throw new Error("Quantidade inválida.");
    }

    const existente = this.itens.get(medicamento.id);

    const novaQuantidade =
      (existente?.quantidade ?? 0) + quantidade;

    this.validarMedicamento(
      medicamento,
      novaQuantidade
    );

    this.itens.set(medicamento.id, {
      medicamento: { ...medicamento },
      quantidade: novaQuantidade
    });
  }

  atualizarQuantidade(
    medicamentoId: number,
    quantidade: number
  ): void {

    if (this.enviando) throw new Error("Dispensação em processamento.");
    const item = this.itens.get(medicamentoId);

    if (!item) {
      throw new Error("Medicamento não encontrado.");
    }

    if (quantidade === 0) {
      this.remover(medicamentoId);
      return;
    }

    this.validarMedicamento(
      item.medicamento,
      quantidade
    );

    item.quantidade = quantidade;
  }

  remover(medicamentoId: number): void {
    if (this.enviando) throw new Error("Dispensação em processamento.");
    this.itens.delete(medicamentoId);
  }

  listarItens(): ItemCarrinho[] {
    return Array.from(this.itens.values()).map(item => ({
      medicamento: { ...item.medicamento },
      quantidade: item.quantidade
    }));
  }

  calcularSubtotal(item: ItemCarrinho): number {
    const precoCentavos = Math.round(
      item.medicamento.preco * 100
    );

    return (precoCentavos * item.quantidade) / 100;
  }

  calcularTotal(): number {
    const totalCentavos = this.listarItens().reduce(
      (total, item) => {
        const precoCentavos = Math.round(
          item.medicamento.preco * 100
        );

        return total + precoCentavos * item.quantidade;
      },
      0
    );

    return totalCentavos / 100;
  }

  totalUnidades(): number {
    return this.listarItens().reduce(
      (total, item) => total + item.quantidade,
      0
    );
  }

  estaVazio(): boolean {
    return this.itens.size === 0;
  }

  limpar(): void {
    if (this.enviando) throw new Error("Dispensação em processamento.");
    this.itens.clear();
    this.leito = this.prescricao?.paciente.leito ?? "";
  }

  gerarPayload(): CriarDispensacaoDTO {

    if (!this.prescricao || !aberta(this.prescricao)) throw new Error("Selecione uma prescrição disponível.");
    if (!this.leito || this.leito.length > 30) {
      throw new Error("Informe um leito válido.");
    }

    if (this.estaVazio()) {
      throw new Error(
        "Adicione pelo menos um medicamento."
      );
    }

    const itens = this.listarItens();

    itens.forEach(item => {
      this.validarMedicamento(
        item.medicamento,
        item.quantidade
      );
    });

    return {
      prescricaoId: this.prescricao.id,
      pacienteId: this.prescricao.paciente.id,
      leito: this.leito,
      itens: itens.map(item => ({
        itemPrescricaoId: this.prescricao!.medicamentos.find(i => i.lotes.some(l => l.id === item.medicamento.id))!.id,
        medicamentoId: item.medicamento.id,
        quantidade: item.quantidade
      }))
    };
  }
}
