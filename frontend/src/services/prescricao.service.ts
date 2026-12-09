import { MOCK, apiFetch, listarTudo } from "./api.config";
export { MOCK } from "./api.config";
import { prescricao } from "./adapters";
import type { PrescricaoMedica } from '../types/prescricao.types';
import { medicamentoService } from './medicamento.service';
export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const r = await apiFetch(path, { ...options, headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...options?.headers } });
  const data = await r.json().catch(() => null);
  if (!r.ok || data === null) throw new Error(data?.message ?? `Erro na API (${r.status}).`);
  return data as T;
}
export const prescricaoService = {
  async listar(): Promise<PrescricaoMedica[]> {
    if (!MOCK) return (await listarTudo('/prescricoes','prescricoes')).map(prescricao);
    const {data} = await medicamentoService.listar({limit:100});
    return [1,2].map(id => ({id, medico:{id,nome:id===1?'Dr. Rafael (demo)':'Dra. Camila (demo)',especialidade:id===1?'Clínica Geral':'Cardiologia'}, paciente:{id,nome:`Paciente fictício ${id}`,leito:`10${id}-A`,setor:'Internação'}, status:'PENDENTE',criadoEm:new Date().toISOString(), medicamentos:data.slice(id===1?0:2,id===1?2:5).map(m=>({id:id*100+m.id,nomeMedicamento:m.nome,dosagem:'Conforme prescrição',quantidade:6,quantidadeDispensada:0,lotes:[m]}))}));
  },
  async buscarPorId(id: number): Promise<PrescricaoMedica> {
    const p = (await this.listar()).find(p=>p.id===id); if(!p) throw new Error('Prescrição não encontrada.'); return p;
  }
};
