import { MOCK as USE_MOCK, apiFetch, objeto, numero, inteiro, texto } from "./api.config";
import { authStore } from "../store/auth.store";
import type {
  CriarDispensacaoDTO,
  DispensacaoResponse,
} from "../types/dispensacao.types";

export class DispensacaoError extends Error {
  constructor(message: string, status: number) {
    super(message);
    this.name = "DispensacaoError";
    this.status = status;
  }

  readonly status: number;
}

export const dispensacaoService = {
  async finalizar(dados: CriarDispensacaoDTO): Promise<DispensacaoResponse> {
    if (USE_MOCK)
      throw new Error(
        "A finalização real está desabilitada no modo demonstração.",
      );

    if (!Number.isInteger(dados.prescricao_id) || dados.prescricao_id <= 0) {
      throw new Error("Selecione uma prescrição válida.");
    }

    if (!dados.medicamentos.length)
      throw new Error("O carrinho está vazio.");

    for (const item of dados.medicamentos) {
      if (
        !Number.isInteger(item.item_prescricao_id) ||
        item.item_prescricao_id <= 0 ||
        !Number.isInteger(item.quantidade) ||
        item.quantidade <= 0
      )
        throw new Error("Item prescrito ou quantidade inválida.");
    }

    const usuarioId = authStore.obterUsuario()?.id;
    const headers = new Headers();
    if (usuarioId) headers.set("x-usuario-id", String(usuarioId));
    const response = await apiFetch("/dispensacoes", {
      method: "POST",
      headers,
      body: JSON.stringify(dados),
    });
    const raw: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const body =
        raw && typeof raw === "object" && !Array.isArray(raw)
          ? (raw as Record<string, unknown>)
          : {};
      throw new DispensacaoError(
        typeof body.erro === "string"
          ? body.erro
          : `Erro ao realizar a dispensação (${response.status}).`,
        response.status,
      );
    }

    const body = objeto(raw);
    const registro = objeto(body.dispensacao);
    const status = texto(body.status_prescricao, "status_prescricao");
    if (status !== "parcial" && status !== "dispensada")
      throw new Error("Status de dispensação incompatível com a API.");

    return {
      mensagem: texto(body.mensagem, "mensagem"),
      status_prescricao: status,
      dispensacao: {
        id: inteiro(registro.id, "dispensacao.id", 1),
        prescricao_id: inteiro(registro.prescricao_id, "prescricao_id", 1),
        usuario_id:
          registro.usuario_id === null
            ? null
            : inteiro(registro.usuario_id, "usuario_id", 1),
        valor_total: numero(registro.valor_total, "valor_total"),
        criado_em: texto(registro.criado_em, "criado_em"),
      },
    };
  },
};
