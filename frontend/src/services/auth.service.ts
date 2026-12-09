import {
  MOCK,
  apiJson,
  objeto,
  desembrulhar,
  texto,
  inteiro,
} from "./api.config";
import type {
  CadastroDTO,
  CadastroResponse,
  LoginDTO,
  LoginResponse,
  Usuario,
} from "../types/auth.types";
import { authStore } from "../store/auth.store";
function usuarioNormalizado(raw: unknown): Usuario {
  const u = objeto(raw);
  return {
    id: inteiro(u.id, "usuario.id", 1),
    nome: texto(u.nome, "usuario.nome"),
    email: typeof u.email === "string" ? u.email : "",
    matricula: typeof u.matricula === "string" ? u.matricula : "",
    perfil: texto(
      u.perfil ?? u.role,
      "usuario.perfil",
    ).toUpperCase() as Usuario["perfil"],
    unidade: (typeof u.unidade === "string"
      ? u.unidade
      : "Não informada") as Usuario["unidade"],
  };
}
export const authService = {
  async cadastrar(dados: CadastroDTO): Promise<CadastroResponse> {
    if (MOCK)
      return {
        id: 1,
        status: "PENDENTE",
        message: "Simulação: cadastro não enviado.",
      };
    const raw = await apiJson("/usuarios", {
      method: "POST",
      body: JSON.stringify(dados),
    });
    const d = desembrulhar(raw);
    const r = d && typeof d === "object" && !Array.isArray(d) ? objeto(d) : {};
    return {
      message:
        typeof r.message === "string"
          ? r.message
          : "Cadastro recebido pelo servidor. Confirme seu acesso com a administração.",
    };
  },
  async login(dados: LoginDTO): Promise<LoginResponse> {
    if (MOCK) {
      throw new Error("Autenticação indisponível no modo demonstração.");
    }

    const raw = await apiJson("/usuarios/login", {
      method: "POST",
      body: JSON.stringify({
        usuario: dados.usuario,
        senha: dados.senha,
      }),
    });

    const envelope = objeto(raw);
    const r = objeto(desembrulhar(raw));

    if (
      envelope.success === false ||
      envelope.sucesso === false ||
      envelope.ok === false ||
      r.success === false ||
      r.sucesso === false ||
      r.ok === false
    ) {
      throw new Error("Login não confirmado pelo servidor.");
    }

    const usuario = usuarioNormalizado(r.usuario ?? r.user ?? r);

    return { usuario };
  },
  async logout(): Promise<void> {
    /* Sem sessão de servidor informada; a interface limpa o perfil local. */
  },
  async obterSessao(): Promise<Usuario | null> {
    return authStore.obterUsuario();
  },
};
