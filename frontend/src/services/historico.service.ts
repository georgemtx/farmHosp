import { historicoMock } from "../mocks/historico.mock";

import type {
  HistoricoFiltros,
  HistoricoResponse,
} from "../types/historico.types";

const API_URL = (
  import.meta.env.VITE_API_URL ??
  "http://localhost:3000/api"
).replace(/\/$/, "");

import { MOCK as USE_MOCK } from "./prescricao.service";

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function dataLocal(valor: string): string {
  const data = new Date(valor);

  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1)
    .padStart(2, "0");
  const dia = String(data.getDate())
    .padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

export const historicoService = {
  async listar(
    filtros: HistoricoFiltros = {},
    signal?: AbortSignal
  ): Promise<HistoricoResponse> {
    const page = filtros.page ?? 1;
    const limit = filtros.limit ?? 10;

    if (USE_MOCK) {
      let registros = [...historicoMock];

      if (filtros.search) {
        const busca = normalizar(filtros.search);

        registros = registros.filter((registro) => {
          const texto = normalizar(
            [
              registro.id,
              registro.prescricaoId,
              registro.paciente.nome,
              registro.paciente.leito,
              registro.medico.nome,
              ...registro.itens.map(
                (item) => item.nome
              ),
            ].join(" ")
          );

          return texto.includes(busca);
        });
      }

      if (filtros.dataInicio) {
        const inicio = filtros.dataInicio;

        registros = registros.filter(
          (registro) =>
            dataLocal(registro.criadoEm) >= inicio
        );
      }

      if (filtros.dataFim) {
        const fim = filtros.dataFim;

        registros = registros.filter(
          (registro) =>
            dataLocal(registro.criadoEm) <= fim
        );
      }

      registros.sort(
        (a, b) =>
          new Date(b.criadoEm).getTime() -
          new Date(a.criadoEm).getTime()
      );

      const total = registros.length;

      const resumo = {
        totalDispensacoes: total,

        totalUnidades: registros.reduce(
          (total, registro) =>
            total +
            registro.itens.reduce(
              (soma, item) => soma + item.quantidade,
              0
            ),
          0
        ),

        valorTotal:
          registros.reduce(
            (total, registro) =>
              total +
              Math.round(registro.valorTotal * 100),
            0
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
    }

    const params = new URLSearchParams();

    params.set("page", String(page));
    params.set("limit", String(limit));

    if (filtros.search) {
      params.set("search", filtros.search);
    }

    if (filtros.dataInicio) {
      params.set("dataInicio", filtros.dataInicio);
    }

    if (filtros.dataFim) {
      params.set("dataFim", filtros.dataFim);
    }

    const response = await fetch(
      `${API_URL}/dispensacoes?${params.toString()}`,
      {
        headers: {
          Accept: "application/json",
        },
        ...(signal ? { signal } : {}),
      }
    );

    if (!response.ok) {
      const erro = await response
        .json()
        .catch(() => null);

      throw new Error(
        erro?.message ??
          "Não foi possível carregar o histórico."
      );
    }

    const resultado = await response.json();

    if (
      !Array.isArray(resultado.data) ||
      !resultado.pagination
    ) {
      throw new Error(
        "Formato de resposta do histórico inválido."
      );
    }

    return resultado as HistoricoResponse;
  },
};