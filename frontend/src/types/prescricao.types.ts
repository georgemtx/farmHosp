export type StatusPrescricao = "pendente" | "parcial" | "dispensada";

export interface ItemPrescricao {
  itemPrescricaoId: number | null;
  medicamentoId: number;
  nome: string;
  lote: string;
  validade: string;
  preco: number;
  estoque: number;
  quantidadePrescrita: number;
  quantidadeDispensada: number;
  quantidadeRestante: number;
}

export interface PrescricaoMedica {
  id: number;
  leito?: string;
  leitoId?: number;
  status: StatusPrescricao;
  criadoEm?: string;
  medicamentos: ItemPrescricao[];
}

export const aberta = (p: PrescricaoMedica): boolean =>
  p.status === "pendente" || p.status === "parcial";
