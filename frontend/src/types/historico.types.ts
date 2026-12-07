export interface ItemHistorico {
  medicamentoId: number;
  itemPrescricaoId: number;
  nome: string;
  lote: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

export interface HistoricoPaciente {
  id: number;
  nome: string;
  leito: string;
  setor: string;
}

export interface HistoricoMedico {
  id: number;
  nome: string;
  especialidade: string;
}

export interface HistoricoDispensacao {
  id: number;
  prescricaoId: number;
  paciente: HistoricoPaciente;
  medico: HistoricoMedico;
  itens: ItemHistorico[];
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
  totalUnidades: number;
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