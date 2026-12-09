
import type { Medicamento } from "./medicamento.types";

export interface ItemCarrinho {
  medicamento: Medicamento;
  quantidade: number;
}

export interface ItemDispensacaoDTO {
  itemPrescricaoId: number;
  medicamentoId: number;
  quantidade: number;
}

export interface CriarDispensacaoDTO {
  prescricaoId: number;
  pacienteId: number;
  leito: string;
  itens: ItemDispensacaoDTO[];
}

export interface ItemDispensacaoResponse {
  itemPrescricaoId?: number;
  medicamentoId: number;
  nome: string;
  lote: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

export interface DispensacaoResponse {
  prescricaoId: number;
  pacienteNome?: string;
  pacienteId?: number;
  id: number;
  leito: string;
  valorTotal: number;
  criadoEm: string;
  itens: ItemDispensacaoResponse[];
}

