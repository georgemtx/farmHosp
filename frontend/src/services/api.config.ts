export const API_URL = (
  import.meta.env.VITE_API_URL ?? "https://farmahosp-backend.onrender.com/api"
).replace(/\/+$/, "");
export const DEMO_AVAILABLE =
  import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === undefined;
export const MOCK =
  import.meta.env.VITE_USE_MOCK === "true" ||
  (DEMO_AVAILABLE && new URLSearchParams(window.location.search).get("demo") === "1");
export async function apiFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body && !headers.has("Content-Type"))
    headers.set("Content-Type", "application/json");
  // API sem JWT: não enviar credenciais nem cabeçalho de autenticação.
  headers.delete("Authorization");
  return fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: "omit",
  });
}
export async function apiJson(
  path: string,
  options?: RequestInit,
): Promise<unknown> {
  const response = await apiFetch(path, options);
  const body = await response.json().catch(() => null);
  if (!response.ok)
    throw new Error(
      body?.message ?? body?.erro ?? `Erro na API (${response.status}).`,
    );
  return body;
}
export function objeto(v: unknown): Record<string, unknown> {
  if (!v || typeof v !== "object" || Array.isArray(v))
    throw new Error("Formato de resposta incompatível com o contrato.");
  return v as Record<string, unknown>;
}
export function desembrulhar(v: unknown): unknown {
  if (v && typeof v === "object" && !Array.isArray(v) && "data" in v)
    return v.data;
  return v;
}
export function lista(v: unknown, chave: string): unknown[] {
  const d = desembrulhar(v);
  if (Array.isArray(d)) return d;
  const a = objeto(d)[chave];
  if (!Array.isArray(a))
    throw new Error(`Listagem ${chave} incompatível com o contrato.`);
  return a;
}
export async function listarTudo(
  path: string,
  chave: string,
  signal?: AbortSignal,
): Promise<unknown[]> {
  const result: unknown[] = [];
  for (let page = 1; page <= 200; page++) {
    const raw = await apiJson(
      `${path}?page=${page}&limit=100`,
      signal ? { signal } : {},
    );
    const rows = lista(raw, chave);
    result.push(...rows);
    if (Array.isArray(raw)) return result;
    const meta = objeto(raw).pagination;
    if (!meta) return result;
    const p = objeto(meta);
    if (
      typeof p.totalPages !== "number" ||
      !Number.isInteger(p.totalPages) ||
      p.totalPages < 0 ||
      p.page !== page
    )
      throw new Error("Paginação incompatível.");
    if (page >= p.totalPages) return result;
    if (!rows.length) throw new Error("Paginação incompleta.");
  }
  throw new Error("Limite de páginas excedido; indicadores não calculados.");
}
export function texto(v: unknown, campo: string): string {
  if (typeof v !== "string" || !v.trim())
    throw new Error(`Campo incompatível: ${campo}.`);
  return v;
}
export function numero(v: unknown, campo: string): number {
  if (
    (typeof v !== "number" && typeof v !== "string") ||
    (typeof v === "string" && !v.trim()) ||
    !Number.isFinite(Number(v)) ||
    Number(v) < 0
  )
    throw new Error(`Campo incompatível: ${campo}.`);
  return Number(v);
}
export function inteiro(v: unknown, campo: string, minimo = 0): number {
  const n = numero(v, campo);
  if (!Number.isInteger(n) || n < minimo)
    throw new Error(`Campo incompatível: ${campo}.`);
  return n;
}
