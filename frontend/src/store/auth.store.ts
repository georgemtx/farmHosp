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

function lerSessao(): Usuario | null {
  try {
    const dados: unknown = JSON.parse(
      sessionStorage.getItem(CHAVE_SESSAO) ?? "null",
    );

    if (!dados || typeof dados !== "object") return null;

    const sessao = dados as Record<string, unknown>;

    return usuarioValido(sessao.usuario) ? sessao.usuario : null;
  } catch {
    return null;
  }
}

function persistir(usuario: Usuario | null): void {
  try {
    if (usuario) {
      sessionStorage.setItem(
        CHAVE_SESSAO,
        JSON.stringify({ usuario }),
      );
    } else {
      sessionStorage.removeItem(CHAVE_SESSAO);
    }
  } catch {
    // A sessão permanece em memória caso o armazenamento esteja indisponível.
  }
}

let atual: Usuario | null = lerSessao();

export const authStore = {
  obterUsuario(): Usuario | null {
    return atual ? { ...atual } : null;
  },

  definirUsuario(usuario: Usuario): void {
    atual = { ...usuario };
    persistir(atual);
    window.dispatchEvent(new Event("auth:changed"));
  },

  limpar(): void {
    atual = null;
    persistir(null);
    window.dispatchEvent(new Event("auth:changed"));
  },
};
