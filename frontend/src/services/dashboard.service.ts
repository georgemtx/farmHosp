import { MOCK, listarTudo } from './api.config';
import { obterDashboardMock } from '../mocks/dashboard.mock';
import { medicamento, prescricao, historico } from './adapters';
import { aberta } from '../types/prescricao.types';
import type { DashboardResponse } from '../types/dashboard.types';
const dia=(d:Date)=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Fortaleza',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
export const dashboardService={async obterResumo(signal?:AbortSignal):Promise<DashboardResponse>{
 if(MOCK)return obterDashboardMock();
 const [m,p,h]=await Promise.all([listarTudo('/medicamentos','medicamentos',signal),listarTudo('/prescricoes','prescricoes',signal),listarTudo('/dispensacoes','dispensacoes',signal)]);
 const medicamentos=m.map(medicamento), prescricoes=p.map(prescricao), registros=h.map(historico).sort((a,b)=>Date.parse(b.criadoEm)-Date.parse(a.criadoEm));
 const agora=new Date(); const hoje=dia(agora); const alertas=medicamentos.flatMap(x=>x.status==='DISPONIVEL'?[]:[{...x,status:x.status}]);
 const dispensacoesSemanais=Array.from({length:7},(_,i)=>{const data=dia(new Date(agora.getTime()-(6-i)*86400000)); return {data,quantidade:registros.filter(r=>dia(new Date(r.criadoEm))===data).length};});
 return {indicadores:{totalMedicamentos:medicamentos.length,prescricoesPendentes:prescricoes.filter(aberta).length,dispensacoesHoje:registros.filter(r=>dia(new Date(r.criadoEm))===hoje).length,alertasEstoque:alertas.length},dispensacoesSemanais,alertas:alertas.slice(0,5),ultimasDispensacoes:registros.slice(0,5).map(r=>({id:r.id,paciente:r.paciente.nome,leito:r.paciente.leito,valorTotal:r.valorTotal,criadoEm:r.criadoEm})),atualizadoEm:agora.toISOString()};
}};
