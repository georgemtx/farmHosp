import { authStore } from "../store/auth.store";

export const API_URL = (
  import.meta.env.VITE_API_URL ?? "https://farmahosp-backend.onrender.com/api"
).replace(/\/+$/, "");

export const DEMO_AVAILABLE =
  import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === undefined;

export const MOCK =
  import.meta.env.VITE_USE_MOCK === "true" ||
  (DEMO_AVAILABLE &&
    new URLSearchParams(window.location.search).get("demo") === "1");

export class ApiError extends Error {
  readonly status: number;

  constructor(
    message: string,
    status: number,
  ) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = authStore.obterToken();

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  } else {
    headers.delete("Authorization");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: "omit",
  });

  if (response.status === 401) {
    authStore.limpar();
  }

  return response;
}

export async function apiJson(
  path: string,
  options?: RequestInit,
): Promise<unknown> {
  const response = await apiFetch(path, options);
  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      body?.message ??
        body?.erro ??
        (response.status === 403
          ? "Você não possui permissão para esta operação."
          : `Erro na API (${response.status}).`),
      response.status,
    );
  }

  return body;
}

export function objeto(valor: unknown): Record<string, unknown> {
  if (!valor || typeof valor !== "object" || Array.isArray(valor)) {
    throw new Error("Formato de resposta incompatível com o contrato.");
  }

  return valor as Record<string, unknown>;
}

export function desembrulhar(valor: unknown): unknown {
  if (
    valor &&
    typeof valor === "object" &&
    !Array.isArray(valor) &&
    "data" in valor
  ) {
    return valor.data;
  }

  return valor;
}

export function lista(valor: unknown, chave: string): unknown[] {
  const dados = desembrulhar(valor);

  if (Array.isArray(dados)) return dados;

  const resultado = objeto(dados)[chave];

  if (!Array.isArray(resultado)) {
    throw new Error(`Listagem ${chave} incompatível com o contrato.`);
  }

  return resultado;
}

export async function listarTudo(
  path: string,
  chave: string,
  signal?: AbortSignal,
): Promise<unknown[]> {
  const resultado: unknown[] = [];

  for (let pagina = 1; pagina <= 200; pagina++) {
    const raw = await apiJson(
      `${path}?page=${pagina}&limit=100`,
      signal ? { signal } : {},
    );

    const linhas = lista(raw, chave);
    resultado.push(...linhas);

    if (Array.isArray(raw)) return resultado;

    const meta = objeto(raw).pagination;
    if (!meta) return resultado;

    const paginacao = objeto(meta);

    if (
      typeof paginacao.totalPages !== "number" ||
      !Number.isInteger(paginacao.totalPages) ||
      paginacao.totalPages < 0 ||
      paginacao.page !== pagina
    ) {
      throw new Error("Paginação incompatível.");
    }

    if (pagina >= paginacao.totalPages) return resultado;
    if (!linhas.length) throw new Error("Paginação incompleta.");
  }

  throw new Error("Limite de páginas excedido; indicadores não calculados.");
}

export function texto(valor: unknown, campo: string): string {
  if (typeof valor !== "string" || !valor.trim()) {
    throw new Error(`Campo incompatível: ${campo}.`);
  }

  return valor;
}

export function numero(valor: unknown, campo: string): number {
  if (
    (typeof valor !== "number" && typeof valor !== "string") ||
    (typeof valor === "string" && !valor.trim()) ||
    !Number.isFinite(Number(valor)) ||
    Number(valor) < 0
  ) {
    throw new Error(`Campo incompatível: ${campo}.`);
  }

  return Number(valor);
}

export function inteiro(
  valor: unknown,
  campo: string,
  minimo = 0,
): number {
  const resultado = numero(valor, campo);

  if (!Number.isInteger(resultado) || resultado < minimo) {
    throw new Error(`Campo incompatível: ${campo}.`);
  }

  return resultado;
}
