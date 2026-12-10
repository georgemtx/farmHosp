export interface Medicamento {
  id: number;
  nome: string;
  lote: string;
  validade: string;
  preco: number;
  estoque: number;
}

export interface ItemDispensacao {
  itemPrescricaoId: number;
  medicamentoId: number;
  quantidade: number;
}

export interface DadosDispensacao {
  prescricaoId: number;
  pacienteId: number;
  leito: string;
  itens: ItemDispensacao[];
}

export interface ItemDispensacaoLegado {
  item_prescricao_id: number;
  medicamento_id?: number;
  quantidade: number;
}

export interface DadosDispensacaoLegado {
  prescricao_id: number;
  paciente_id?: number;
  leito?: string;
  medicamentos: ItemDispensacaoLegado[];
}

export interface ErroAplicacao extends Error {
  statusCode?: number;
}
