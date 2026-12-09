import { MOCK as USE_MOCK, listarTudo } from "./api.config";
import { historico } from "./adapters";
import { historicoMock } from "../mocks/historico.mock";
import type {
  HistoricoFiltros,
  HistoricoResponse,
} from "../types/historico.types";

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function dataLocal(valor: string): string {
  const data = new Date(valor);
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

export const historicoService = {
  async listar(
    filtros: HistoricoFiltros = {},
    signal?: AbortSignal,
  ): Promise<HistoricoResponse> {
    const page = filtros.page ?? 1;
    const limit = filtros.limit ?? 10;
    let registros = USE_MOCK
      ? [...historicoMock]
      : (
          await listarTudo("/dispensacoes", "dispensacoes", signal)
        ).map(historico);

    if (filtros.search) {
      const busca = normalizar(filtros.search);
      registros = registros.filter((registro) =>
        normalizar(
          [registro.id, registro.prescricaoId, registro.leito].join(" "),
        ).includes(busca),
      );
    }

    if (filtros.dataInicio) {
      registros = registros.filter(
        (registro) => dataLocal(registro.criadoEm) >= filtros.dataInicio!,
      );
    }

    if (filtros.dataFim) {
      registros = registros.filter(
        (registro) => dataLocal(registro.criadoEm) <= filtros.dataFim!,
      );
    }

    registros.sort(
      (a, b) =>
        new Date(b.criadoEm).getTime() - new Date(a.criadoEm).getTime(),
    );

    const total = registros.length;
    const resumo = {
      totalDispensacoes: total,
      totalItens: registros.reduce(
        (soma, registro) => soma + registro.totalItens,
        0,
      ),
      valorTotal:
        registros.reduce(
          (soma, registro) => soma + Math.round(registro.valorTotal * 100),
          0,
        ) / 100,
    };
    const inicio = (page - 1) * limit;

    return {
      data: registros.slice(inicio, inicio + limit),
      resumo,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },
};
