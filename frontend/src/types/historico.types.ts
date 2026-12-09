export interface HistoricoDispensacao {
  id: number;
  prescricaoId: number;
  leito: string;
  totalItens: number;
  valorTotal: number;
  criadoEm: string;
}

export interface HistoricoFiltros {
  search?: string;
  dataInicio?: string;
  dataFim?: string;
  page?: number;
  limit?: number;
}

export interface HistoricoResumo {
  totalDispensacoes: number;
  totalItens: number;
  valorTotal: number;
}

export interface HistoricoResponse {
  data: HistoricoDispensacao[];

  resumo?: HistoricoResumo;

  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}