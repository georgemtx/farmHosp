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
  const usuario = objeto(raw);

  return {
    id: inteiro(usuario.id, "usuario.id", 1),
    nome: texto(usuario.nome, "usuario.nome"),
    email: typeof usuario.email === "string" ? usuario.email : "",
    matricula:
      typeof usuario.matricula === "string" ? usuario.matricula : "",
    perfil: texto(
      usuario.perfil ?? usuario.role,
      "usuario.perfil",
    ).toUpperCase() as Usuario["perfil"],
    unidade: (
      typeof usuario.unidade === "string"
        ? usuario.unidade
        : "Não informada"
    ) as Usuario["unidade"],
  };
}

export const authService = {
  async cadastrar(dados: CadastroDTO): Promise<CadastroResponse> {
    if (MOCK) {
      return {
        id: 1,
        status: "PENDENTE",
        message: "Simulação: cadastro não enviado.",
      };
    }

    const raw = await apiJson("/usuarios", {
      method: "POST",
      body: JSON.stringify(dados),
    });

    const dadosResposta = desembrulhar(raw);
    const resposta =
      dadosResposta &&
      typeof dadosResposta === "object" &&
      !Array.isArray(dadosResposta)
        ? objeto(dadosResposta)
        : {};

    return {
      message:
        typeof resposta.message === "string"
          ? resposta.message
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
    const resposta = objeto(desembrulhar(raw));

    if (
      envelope.success === false ||
      envelope.sucesso === false ||
      envelope.ok === false ||
      resposta.success === false ||
      resposta.sucesso === false ||
      resposta.ok === false
    ) {
      throw new Error("Login não confirmado pelo servidor.");
    }

    const usuario = usuarioNormalizado(
      resposta.usuario ?? resposta.user ?? resposta,
    );
    const token = texto(resposta.token, "token");

    return { token, usuario };
  },

  async logout(): Promise<void> {
    authStore.limpar();
  },

  async obterSessao(): Promise<Usuario | null> {
    return authStore.obterUsuario();
  },
};
