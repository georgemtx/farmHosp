import type {
  CadastroDTO,
  CadastroResponse,
  LoginDTO,
  LoginResponse,
  Usuario,
} from "../types/auth.types";

const API_URL = (
  import.meta.env.VITE_API_URL ??
  "http://localhost:3000/api"
).replace(/\/$/, "");

const USE_MOCK =
  import.meta.env.VITE_USE_MOCK === "true";

async function request<T>(
  endpoint: string,
  dados: unknown
): Promise<T> {
  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      method: "POST",

      credentials: "include",

      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },

      body: JSON.stringify(dados),
    }
  );

  const resultado = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    throw new Error(
      resultado?.message ??
      "Não foi possível concluir a operação."
    );
  }

  if (!resultado) {
    throw new Error("Resposta inválida do servidor.");
  }

  return (resultado.data ?? resultado) as T;
}

export const authService = {
  async cadastrar(
    dados: CadastroDTO
  ): Promise<CadastroResponse> {

    if (USE_MOCK) {
      await new Promise<void>((resolve) =>
        setTimeout(resolve, 600)
      );

      return {
        id: 1,
        status: "PENDENTE",
        message:
          "Simulação: solicitação de cadastro recebida.",
      };
    }

    return request<CadastroResponse>(
      "/auth/register",
      dados
    );
  },

  async login(
    dados: LoginDTO
  ): Promise<LoginResponse> {

    if (USE_MOCK) {
      throw new Error(
        "Autenticação real indisponível no modo demonstração."
      );
    }

    return request<LoginResponse>(
      "/auth/login",
      dados
    );
  },
  async logout(): Promise<void> {
    if (USE_MOCK) return;
    const r = await fetch(`${API_URL}/auth/logout`, {method:'POST',credentials:'include'});
    if (!r.ok && r.status !== 401) throw new Error('Não foi possível encerrar a sessão.');
  },
  async obterSessao(): Promise<Usuario | null> {
    if (USE_MOCK) return null;
    const r = await fetch(`${API_URL}/auth/me`, {credentials:'include',headers:{Accept:'application/json'}});
    if (r.status === 401) return null;
    if (!r.ok) throw new Error('Não foi possível consultar a sessão.');
    const body = await r.json(); const data = body.data ?? body; const u = data.usuario ?? data;
    if(typeof u?.id !== 'number' || typeof u.nome !== 'string' || typeof u.perfil !== 'string' || typeof u.unidade !== 'string') throw new Error('Sessão inválida.');
    return u as Usuario;
  },
};