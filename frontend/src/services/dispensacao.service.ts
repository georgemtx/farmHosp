
import type {
  CriarDispensacaoDTO,
  DispensacaoResponse
} from "../types/dispensacao.types";

const API_URL =
  import.meta.env.VITE_API_URL ??
  "http://localhost:3000/api";

export const dispensacaoService = {

  async finalizar(
    dados: CriarDispensacaoDTO, chave: string
  ): Promise<DispensacaoResponse> {

    const response = await fetch(
      `${API_URL}/dispensacoes`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "Idempotency-Key": chave
        },
        body: JSON.stringify(dados)
      }
    );

    const resultado = await response
      .json()
      .catch(() => null);

    if (!response.ok) {
      throw new Error(
        resultado?.message ??
        "Não foi possível finalizar a dispensação."
      );
    }

    if (!resultado) {
      throw new Error("Resposta inválida da API.");
    }

    return resultado as DispensacaoResponse;
  }
};
