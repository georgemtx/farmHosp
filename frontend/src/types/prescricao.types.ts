import type { Medicamento } from './medicamento.types';
export interface ItemPrescricao {
  id: number; nomeMedicamento: string; dosagem: string;
  quantidade: number; quantidadeDispensada: number; lotes: Medicamento[];
}
export interface PrescricaoMedica {
  id: number; medico: { id: number; nome: string; especialidade: string };
  paciente: { id: number; nome: string; leito: string; setor: string };
  status: 'PENDENTE' | 'PARCIALMENTE_DISPENSADA' | 'DISPENSADA' | 'CANCELADA';
  criadoEm: string; medicamentos: ItemPrescricao[];
}
export const aberta = (p: PrescricaoMedica) => p.status === 'PENDENTE' || p.status === 'PARCIALMENTE_DISPENSADA';
