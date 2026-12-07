export interface Medicamento {
  id: number;
  nome: string;
  lote: string;
  validade: string;
  preco: number;
  estoque: number;
}

export interface ItemDispensacao {
  item_prescricao_id: number;
  quantidade: number;
}

export interface DadosDispensacao {
  prescricao_id: number;
  usuario_id: number;
  medicamentos: ItemDispensacao[];
}

export interface ErroAplicacao extends Error {
  statusCode?: number;
}
