import { MOCK as USE_MOCK, apiFetch, listarTudo, desembrulhar } from "./api.config";

import { medicamento } from "./adapters";
import { medicamentosMock } from "../mocks/medicamentos.mock";
import { Medicamento } from "../models/Medicamento";

import type {
  Medicamento as MedicamentoData,
  CriarMedicamentoDTO,
  MedicamentoFiltros,
  PaginatedResponse
} from "../types/medicamento.types";

const medicamentos = [...medicamentosMock];

async function request<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await apiFetch(
    `${endpoint}`,
    {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      }
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message ?? "Erro na comunicação com a API."
    );
  }

  if (data === null) {
    throw new Error("Resposta inválida da API.");
  }

  return data as T;
}

export const medicamentoService = {
  async listar(
    filtros: MedicamentoFiltros = {}
  ): Promise<PaginatedResponse<MedicamentoData>> {

    {
      const origem = USE_MOCK ? medicamentos : (await listarTudo("/medicamentos", "medicamentos")).map(medicamento);
      const search = filtros.search?.toLowerCase() ?? "";

      const resultado = origem
        .map(m => new Medicamento({ ...m }).toJSON())
        .filter(m =>
          (
            m.nome.toLowerCase().includes(search) ||
            m.lote.toLowerCase().includes(search)
          ) &&
          (!filtros.lote || m.lote === filtros.lote) && (!filtros.status || m.status === filtros.status)
        );

      const page = filtros.page ?? 1;
      const limit = filtros.limit ?? 10;

      return {
        data: resultado.slice(
          (page - 1) * limit,
          page * limit
        ),
        pagination: {
          page,
          limit,
          total: resultado.length,
          totalPages: Math.ceil(resultado.length / limit)
        }
      };
    }


  },

  async cadastrar(
    dados: CriarMedicamentoDTO
  ): Promise<MedicamentoData> {

    if (USE_MOCK) {
      const duplicado = medicamentos.some(
        m =>
          m.nome === dados.nome &&
          m.lote === dados.lote
      );

      if (duplicado) {
        throw new Error(
          "Medicamento já cadastrado neste lote."
        );
      }

      const novo = new Medicamento({
        ...dados,
        id: Math.max(0, ...medicamentos.map(m => m.id)) + 1,
        status: "DISPONIVEL",
        criadoEm: new Date().toISOString()
      }).toJSON();

      medicamentos.push(novo);

      return novo;
    }

    return medicamento(desembrulhar(await request<unknown>("/medicamentos", {
      method: "POST",
      body: JSON.stringify(dados)
    })));
  },

  async atualizar(
    id: number,
    dados: CriarMedicamentoDTO
  ): Promise<MedicamentoData> {
    if (USE_MOCK) {
      const indice = medicamentos.findIndex(m => m.id === id);

      if (indice < 0) {
        throw new Error("Medicamento não encontrado.");
      }

      const atualizado = new Medicamento({
        ...medicamentos[indice],
        ...dados,
        status: "DISPONIVEL"
      }).toJSON();

      medicamentos[indice] = atualizado;
      return atualizado;
    }

    return medicamento(desembrulhar(await request<unknown>(
      `/medicamentos/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(dados)
      }
    )));
  }
};

