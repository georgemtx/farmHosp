export interface DashboardIndicadores {
  totalMedicamentos: number;
  prescricoesPendentes: number;
  dispensacoesHoje: number;
  alertasEstoque: number;
}

export interface DispensacaoDiaria {
  data: string;
  quantidade: number;
}

export type AlertaEstoqueStatus =
  | "SEM_ESTOQUE"
  | "VENCIDO";

export interface AlertaEstoque {
  id: number;
  nome: string;
  lote: string;
  estoque: number;
  validade: string;
  status: AlertaEstoqueStatus;
}

export interface DispensacaoRecente {
  id: number;
  prescricaoId: number;
  leito: string;
  valorTotal: number;
  criadoEm: string;
}

export interface DashboardResponse {
  indicadores: DashboardIndicadores;
  dispensacoesSemanais: DispensacaoDiaria[];
  alertas: AlertaEstoque[];
  ultimasDispensacoes: DispensacaoRecente[];
  atualizadoEm: string;
}