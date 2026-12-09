
import type { Medicamento } from "./medicamento.types";

export interface ItemCarrinho {
  itemPrescricaoId: number;
  medicamento: Medicamento;
  quantidade: number;
  quantidadeRestante: number;
}

export interface ItemDispensacaoDTO {
  item_prescricao_id: number;
  quantidade: number;
}

export interface CriarDispensacaoDTO {
  prescricao_id: number;
  medicamentos: ItemDispensacaoDTO[];
}

export interface DispensacaoRegistroResponse {
  id: number;
  prescricao_id: number;
  usuario_id: number | null;
  valor_total: number | string;
  criado_em: string;
}

export interface DispensacaoResponse {
  mensagem: string;
  dispensacao: DispensacaoRegistroResponse;
  status_prescricao: "parcial" | "dispensada";
}

