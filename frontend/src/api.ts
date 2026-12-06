const API_URL = "http://localhost:3000/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.erro || `Erro na requisicao: ${response.status}`);
  }

  return body as T;
}

export interface Medicamento {
  id: number;
  nome: string;
  lote: string;
  validade: string;
  preco: number | string;
  estoque: number;
}

export interface Prescricao {
  id: number;
  medico_responsavel: string;
  status: string;
  medicamentos: Array<{
    nome: string;
    quantidade_restante: number | string;
  }>;
}

export interface Dispensacao {
  id: number;
  prescricao_id: number;
  leito: string;
  valor_total: number | string;
  criado_em: string;
  total_itens: number | string;
}

export const api = {
  listarMedicamentos: () =>
    request<Medicamento[]>("/medicamentos"),
  cadastrarMedicamento: (dados: Omit<Medicamento, "id">) =>
    request<Medicamento>("/medicamentos", {
      method: "POST",
      body: JSON.stringify(dados),
    }),
  listarPrescricoes: () =>
    request<Prescricao[]>("/prescricoes"),
  listarDispensacoes: () =>
    request<Dispensacao[]>("/dispensacoes"),
};
