import type {
  CriarDispensacaoDTO,
  DispensacaoResponse,
} from "../types/dispensacao.types";

const API_URL = (
  import.meta.env.VITE_API_URL ??
  "http://localhost:3000/api"
).replace(/\/$/, "");

import { MOCK as USE_MOCK } from "./prescricao.service";

export class DispensacaoError extends Error {
  constructor(
    message: string,
    status: number,
    code?: string
  ) {
    super(message);
    this.name = "DispensacaoError";
    this.status = status;
    this.code = code;
  }

  public readonly status: number;
  public readonly code?: string;
}

export const dispensacaoService = {
  async finalizar(
    dados: CriarDispensacaoDTO,
    idempotencyKey: string
  ): Promise<DispensacaoResponse> {
    if (USE_MOCK) {
      throw new Error(
        "A finalização real está desabilitada no modo demonstração."
      );
    }

    if (!dados.prescricaoId || !dados.pacienteId) {
      throw new Error("Selecione uma prescrição válida.");
    }

    if (!dados.itens.length) {
      throw new Error("O carrinho está vazio.");
    }

    for (const item of dados.itens) {
      if (
        !Number.isInteger(item.quantidade) ||
        item.quantidade <= 0
      ) {
        throw new Error("Quantidade inválida.");
      }
    }

    const response = await fetch(
      `${API_URL}/dispensacoes`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify(dados),
      }
    );

    const resultado = await response
      .json()
      .catch(() => null);

    if (!response.ok) {
      const mensagens: Record<number, string> = {
        400: "Dados da dispensação inválidos.",
        401: "Usuário não autenticado.",
        403: "Usuário sem permissão.",
        404: "Prescrição ou medicamento não encontrado.",
        409: "Conflito de estoque ou saldo da prescrição.",
        422: "A dispensação não atende às regras de negócio.",
        500: "Erro interno do servidor.",
      };

      throw new DispensacaoError(
        resultado?.message ??
          mensagens[response.status] ??
          "Não foi possível finalizar a dispensação.",
        response.status,
        resultado?.code
      );
    }

    const registro = resultado?.data ?? resultado;

    if (
      !registro ||
      typeof registro.id !== "number" ||
      !Array.isArray(registro.itens)
    ) {
      throw new Error(
        "Não foi possível confirmar o registro. Consulte o histórico antes de repetir a operação."
      );
    }

    return registro as DispensacaoResponse;
  },
};