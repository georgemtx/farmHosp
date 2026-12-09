import type { DashboardResponse } from "../types/dashboard.types";
import { medicamentoService } from "../services/medicamento.service";
import { prescricaoService } from "../services/prescricao.service";
import { historicoMock } from "./historico.mock";
import { aberta } from "../types/prescricao.types";
import type { Medicamento } from "../types/medicamento.types";
function dia(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export async function obterDashboardMock(): Promise<DashboardResponse> {
  const medicamentos: Medicamento[] = [];
  for (let page = 1; ; page++) {
    const r = await medicamentoService.listar({ page, limit: 100 });
    medicamentos.push(...r.data);
    if (page >= r.pagination.totalPages) break;
  }
  const prescricoes = await prescricaoService.listar();
  const hoje = new Date();
  const historico = [...historicoMock].sort(
    (a, b) => Date.parse(b.criadoEm) - Date.parse(a.criadoEm),
  );
  const alertas = medicamentos.flatMap((m) =>
    m.status === "DISPONIVEL" ? [] : [{ ...m, status: m.status }],
  );
  const dispensacoesSemanais = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(hoje);
    d.setDate(d.getDate() - 6 + i);
    const data = dia(d);
    return {
      data,
      quantidade: historico.filter((h) => dia(new Date(h.criadoEm)) === data)
        .length,
    };
  });
  return {
    indicadores: {
      totalMedicamentos: medicamentos.length,
      prescricoesPendentes: prescricoes.filter(aberta).length,
      dispensacoesHoje: historico.filter(
        (h) => dia(new Date(h.criadoEm)) === dia(hoje),
      ).length,
      alertasEstoque: alertas.length,
    },
    dispensacoesSemanais,
    alertas: alertas.slice(0, 5),
    ultimasDispensacoes: historico
      .slice(0, 5)
      .map((h) => ({
        id: h.id,
        paciente: h.paciente.nome,
        leito: h.paciente.leito,
        valorTotal: h.valorTotal,
        criadoEm: h.criadoEm,
      })),
    atualizadoEm: hoje.toISOString(),
  };
}
