export type MedicamentoStatus =
  | "DISPONIVEL"
  | "ESTOQUE_BAIXO"
  | "SEM_ESTOQUE"
  | "VENCIDO";

export interface Medicamento {
  id: number;
  nome: string;
  lote: string;
  validade: string;
  preco: number;
  estoque: number;
  status: MedicamentoStatus;
  criadoEm: string;
}

export interface CriarMedicamentoDTO {
  nome: string;
  lote: string;
  validade: string;
  preco: number;
  estoque: number;
}

export interface MedicamentoFiltros {
  search?: string;
  lote?: string;
  status?: MedicamentoStatus;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
