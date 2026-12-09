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
  const perfil = texto(u.perfil, "usuario.perfil");
  if (
    ![
      "FARMACEUTICO",
      "ENFERMEIRO",
      "TECNICO_ENFERMAGEM",
      "MEDICO",
      "ADMIN",
      "ADMINISTRADOR",
    ].includes(perfil)
  )
    throw new Error("Perfil de usuário incompatível com a API.");
  const unidade = texto(u.unidade, "usuario.unidade");
  if (
    !["CENTRAL", "UTI", "CENTRO_CIRURGICO", "ONCOLOGIA"].includes(unidade)
  )
    throw new Error("Unidade de usuário incompatível com a API.");
  return {
    id: inteiro(u.id, "usuario.id", 1),
    nome: texto(u.nome, "usuario.nome"),
    email: texto(u.email, "usuario.email"),
    matricula: texto(u.matricula, "usuario.matricula"),
    perfil: perfil as Usuario["perfil"],
    unidade: unidade as Usuario["unidade"],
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
    const r = objeto(desembrulhar(raw));
    const status = texto(r.status, "cadastro.status");
    if (status !== "ATIVO" && status !== "PENDENTE")
      throw new Error("Status de cadastro incompatível com a API.");
    return {
      id: inteiro(r.id, "cadastro.id", 1),
      status,
      message: texto(r.message, "cadastro.message"),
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

    const r = objeto(desembrulhar(raw));
    const usuario = usuarioNormalizado(r.usuario);

    return { usuario };
  },
  async logout(): Promise<void> {
    /* Sem sessão de servidor informada; a interface limpa o perfil local. */
  },
  async obterSessao(): Promise<Usuario | null> {
    return authStore.obterUsuario();
  },
};
