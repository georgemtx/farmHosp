import { MOCK, listarTudo } from "./api.config";
import { obterDashboardMock } from "../mocks/dashboard.mock";
import { medicamento, prescricao, historico } from "./adapters";
import { aberta } from "../types/prescricao.types";
import type { DashboardResponse } from "../types/dashboard.types";

const dia = (data: Date) =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Fortaleza",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(data);

export const dashboardService = {
  async obterResumo(signal?: AbortSignal): Promise<DashboardResponse> {
    if (MOCK) return obterDashboardMock();

    const [medicamentosRaw, prescricoesRaw, dispensacoesRaw] =
      await Promise.all([
        listarTudo("/medicamentos", "medicamentos", signal),
        listarTudo("/prescricoes", "prescricoes", signal),
        listarTudo("/dispensacoes", "dispensacoes", signal),
      ]);
    const medicamentos = medicamentosRaw.map(medicamento);
    const prescricoes = prescricoesRaw.map(prescricao);
    const registros = dispensacoesRaw
      .map(historico)
      .sort((a, b) => Date.parse(b.criadoEm) - Date.parse(a.criadoEm));
    const agora = new Date();
    const hoje = dia(agora);
    const alertas = medicamentos.flatMap((item) =>
      item.status === "DISPONIVEL" ? [] : [{ ...item, status: item.status }],
    );
    const dispensacoesSemanais = Array.from({ length: 7 }, (_, index) => {
      const data = dia(
        new Date(agora.getTime() - (6 - index) * 86400000),
      );
      return {
        data,
        quantidade: registros.filter(
          (registro) => dia(new Date(registro.criadoEm)) === data,
        ).length,
      };
    });

    return {
      indicadores: {
        totalMedicamentos: medicamentos.length,
        prescricoesPendentes: prescricoes.filter(aberta).length,
        dispensacoesHoje: registros.filter(
          (registro) => dia(new Date(registro.criadoEm)) === hoje,
        ).length,
        alertasEstoque: alertas.length,
      },
      dispensacoesSemanais,
      alertas: alertas.slice(0, 5),
      ultimasDispensacoes: registros.slice(0, 5).map((registro) => ({
        id: registro.id,
        prescricaoId: registro.prescricaoId,
        leito: registro.leito,
        valorTotal: registro.valorTotal,
        criadoEm: registro.criadoEm,
      })),
      atualizadoEm: agora.toISOString(),
    };
  },
};
