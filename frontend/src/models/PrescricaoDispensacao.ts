import { aberta, type ItemPrescricao, type PrescricaoMedica } from "../types/prescricao.types";
import { Medicamento as MedicamentoModel } from "./Medicamento";
import type { ItemCarrinho, CriarDispensacaoDTO } from "../types/dispensacao.types";

export class PrescricaoDispensacao {
  private itens = new Map<number, ItemCarrinho>();
  private prescricao: PrescricaoMedica | null = null;
  private enviando = false;

  emEnvio(): boolean {
    return this.enviando;
  }

  definirEnvio(valor: boolean): void {
    this.enviando = valor;
  }

  obterPrescricao(): PrescricaoMedica | null {
    return this.prescricao;
  }

  selecionarPrescricao(prescricao: PrescricaoMedica | null): void {
    if (this.enviando) throw new Error("Dispensação em processamento.");
    if (prescricao && !aberta(prescricao))
      throw new Error("Prescrição indisponível.");
    if (this.prescricao?.id !== prescricao?.id) this.itens.clear();
    this.prescricao = prescricao;
  }

  limite(item: ItemPrescricao): number {
    return item.itemPrescricaoId === null
      ? 0
      : Math.max(0, Math.min(item.estoque, item.quantidadeRestante));
  }

  adicionar(item: ItemPrescricao, quantidade = 1): void {
    if (this.enviando) throw new Error("Dispensação em processamento.");
    if (!this.prescricao || !aberta(this.prescricao))
      throw new Error("Selecione uma prescrição disponível.");
    if (item.itemPrescricaoId === null)
      throw new Error(
        "A API não informou o ID do item_prescricao; a dispensação não pode ser identificada com segurança.",
      );
    if (!Number.isInteger(quantidade) || quantidade <= 0)
      throw new Error("Quantidade inválida.");
    const agora = new Date();
    const hoje = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}-${String(agora.getDate()).padStart(2, "0")}`;
    if (item.validade.slice(0, 10) < hoje)
      throw new Error("Medicamento vencido.");

    const existente = this.itens.get(item.itemPrescricaoId);
    const novaQuantidade = (existente?.quantidade ?? 0) + quantidade;
    if (novaQuantidade > this.limite(item))
      throw new Error(
        `Quantidade acima do estoque ou saldo prescrito para ${item.nome}.`,
      );

    const medicamento = new MedicamentoModel({
      id: item.medicamentoId,
      nome: item.nome,
      lote: item.lote,
      validade: item.validade,
      preco: item.preco,
      estoque: item.estoque,
      status: "DISPONIVEL",
    }).toJSON();

    this.itens.set(item.itemPrescricaoId, {
      itemPrescricaoId: item.itemPrescricaoId,
      medicamento,
      quantidade: novaQuantidade,
      quantidadeRestante: item.quantidadeRestante,
    });
  }

  atualizarQuantidade(itemPrescricaoId: number, quantidade: number): void {
    if (this.enviando) throw new Error("Dispensação em processamento.");
    const item = this.itens.get(itemPrescricaoId);
    if (!item) throw new Error("Item prescrito não encontrado.");
    if (quantidade === 0) {
      this.remover(itemPrescricaoId);
      return;
    }
    if (
      !Number.isInteger(quantidade) ||
      quantidade < 0 ||
      quantidade > Math.min(item.medicamento.estoque, item.quantidadeRestante)
    )
      throw new Error("Quantidade acima do estoque ou saldo prescrito.");
    item.quantidade = quantidade;
  }

  remover(itemPrescricaoId: number): void {
    if (this.enviando) throw new Error("Dispensação em processamento.");
    this.itens.delete(itemPrescricaoId);
  }

  listarItens(): ItemCarrinho[] {
    return Array.from(this.itens.values()).map((item) => ({
      ...item,
      medicamento: { ...item.medicamento },
    }));
  }

  calcularSubtotal(item: ItemCarrinho): number {
    return (Math.round(item.medicamento.preco * 100) * item.quantidade) / 100;
  }

  calcularTotal(): number {
    const totalCentavos = this.listarItens().reduce(
      (total, item) =>
        total + Math.round(item.medicamento.preco * 100) * item.quantidade,
      0,
    );
    return totalCentavos / 100;
  }

  totalUnidades(): number {
    return this.listarItens().reduce(
      (total, item) => total + item.quantidade,
      0,
    );
  }

  estaVazio(): boolean {
    return this.itens.size === 0;
  }

  limpar(): void {
    if (this.enviando) throw new Error("Dispensação em processamento.");
    this.itens.clear();
  }

  gerarPayload(): CriarDispensacaoDTO {
    if (!this.prescricao || !aberta(this.prescricao))
      throw new Error("Selecione uma prescrição disponível.");
    if (this.estaVazio())
      throw new Error("Adicione pelo menos um medicamento.");

    return {
      prescricao_id: this.prescricao.id,
      medicamentos: this.listarItens().map((item) => ({
        item_prescricao_id: item.itemPrescricaoId,
        quantidade: item.quantidade,
      })),
    };
  }
}
