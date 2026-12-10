import type { Usuario } from "../types/auth.types";

const CHAVE_SESSAO = "farmahosp:auth";

function usuarioValido(valor: unknown): valor is Usuario {
  if (!valor || typeof valor !== "object") return false;

  const usuario = valor as Record<string, unknown>;

  return (
    typeof usuario.id === "number" &&
    typeof usuario.nome === "string" &&
    typeof usuario.email === "string" &&
    typeof usuario.matricula === "string" &&
    typeof usuario.unidade === "string" &&
    typeof usuario.perfil === "string"
  );
}

function tokenValido(token: unknown): token is string {
  if (typeof token !== "string" || !token) return false;

  try {
    const partes = token.split(".");

    if (partes.length !== 3) return false;

    const base64 = partes[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(
      atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")),
    ) as { exp?: unknown };

    return (
      typeof payload.exp === "number" &&
      payload.exp * 1000 > Date.now()
    );
  } catch {
    return false;
  }
}

function lerSessao(): { usuario: Usuario; token: string } | null {
  try {
    const dados: unknown = JSON.parse(
      sessionStorage.getItem(CHAVE_SESSAO) ?? "null",
    );

    if (!dados || typeof dados !== "object") return null;

    const sessao = dados as Record<string, unknown>;

    return usuarioValido(sessao.usuario) && tokenValido(sessao.token)
      ? { usuario: sessao.usuario, token: sessao.token }
      : null;
  } catch {
    return null;
  }
}

function persistir(sessao: { usuario: Usuario; token: string } | null): void {
  try {
    if (sessao) {
      sessionStorage.setItem(
        CHAVE_SESSAO,
        JSON.stringify(sessao),
      );
    } else {
      sessionStorage.removeItem(CHAVE_SESSAO);
    }
  } catch {
    // A sessão permanece em memória caso o armazenamento esteja indisponível.
  }
}

const sessaoInicial = lerSessao();
let atual: Usuario | null = sessaoInicial?.usuario ?? null;
let tokenAtual: string | null = sessaoInicial?.token ?? null;

export const authStore = {
  obterUsuario(): Usuario | null {
    return atual ? { ...atual } : null;
  },

  obterToken(): string | null {
    return tokenAtual;
  },

  definirSessao(sessao: { usuario: Usuario; token: string }): void {
    atual = { ...sessao.usuario };
    tokenAtual = sessao.token;
    persistir({ usuario: atual, token: sessao.token });
    window.dispatchEvent(new Event("auth:changed"));
  },

  limpar(): void {
    atual = null;
    tokenAtual = null;
    persistir(null);
    window.dispatchEvent(new Event("auth:changed"));
  },
};
