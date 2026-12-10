import bcrypt from "bcryptjs";

import * as usuarioRepository from "../repositories/usuarioRepository.js";
import * as logsService from "./logsService.js";

// Tipos aceitos pelo sistema
type UnidadeFarmaceutica = "CENTRAL" | "UTI" | "CENTRO_CIRURGICO" | "ONCOLOGIA";

type PerfilProfissional =
  | "FARMACEUTICO"
  | "ENFERMEIRO"
  | "TECNICO_ENFERMAGEM"
  | "MEDICO"
  | "ADMIN"
  | "ADMINISTRADOR";

interface UsuarioBanco {
  id: number;
  nome: string;
  email: string;
  matricula: string | null;
  unidade: string | null;
  perfil: string;
  ativo: boolean;
  senha_hash: string;
}

// Criar erros da aplicação
function criarErro(mensagem: string, statusCode: number) {
  return Object.assign(new Error(mensagem), { statusCode });
}

// Validar unidade
function validarUnidade(valor: unknown): valor is UnidadeFarmaceutica {
  return (
    typeof valor === "string" &&
    ["CENTRAL", "UTI", "CENTRO_CIRURGICO", "ONCOLOGIA"].includes(valor)
  );
}

// Validar perfil
function validarPerfil(valor: unknown): valor is PerfilProfissional {
  return (
    typeof valor === "string" &&
    [
      "FARMACEUTICO",
      "ENFERMEIRO",
      "TECNICO_ENFERMAGEM",
      "MEDICO",
      "ADMIN",
      "ADMINISTRADOR",
    ].includes(valor)
  );
}

// Remover informações sensíveis
function normalizarPerfil(valor: unknown): PerfilProfissional {
  if (typeof valor !== "string") {
    throw criarErro("Perfil profissional inválido.", 500);
  }

  const perfil = valor.trim().toUpperCase();

  if (!validarPerfil(perfil)) {
    throw criarErro("Perfil profissional inválido.", 500);
  }

  return perfil;
}

function dadosPublicos(usuario: UsuarioBanco) {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    matricula: usuario.matricula ?? "",
    unidade: usuario.unidade ?? "",
    perfil: normalizarPerfil(usuario.perfil),
  };
}

// Listar usuários
export async function listarUsuarios() {
  return usuarioRepository.listarUsuarios();
}

// Buscar usuário por ID
export async function buscarUsuario(id: number) {
  if (!Number.isInteger(id) || id <= 0) {
    throw criarErro("ID de usuário inválido.", 400);
  }

  const usuario = await usuarioRepository.buscarUsuarioPorId(id);

  if (!usuario) {
    throw criarErro("Usuário não encontrado.", 404);
  }

  return dadosPublicos(usuario);
}

// Cadastrar usuário
export async function cadastrarUsuario(
  dados: {
    nome: string;
    email: string;
    matricula: string;
    unidade: UnidadeFarmaceutica;
    perfil: PerfilProfissional;
    senha: string;
  },
  usuarioId: number | null,
) {
  const { nome, email, matricula, unidade, perfil, senha } = dados;

  if (
    typeof nome !== "string" ||
    typeof email !== "string" ||
    typeof matricula !== "string" ||
    typeof senha !== "string" ||
    !nome.trim() ||
    !email.trim() ||
    !matricula.trim() ||
    !senha
  ) {
    throw criarErro("Preencha todos os campos obrigatórios.", 400);
  }

  if (!validarUnidade(unidade)) {
    throw criarErro("Unidade farmacêutica inválida.", 400);
  }

  if (!validarPerfil(perfil)) {
    throw criarErro("Perfil profissional inválido.", 400);
  }

  // O cadastro público nunca pode criar contas administrativas.
  if (perfil === "ADMIN" || perfil === "ADMINISTRADOR") {
    throw criarErro(
      "Perfis administrativos só podem ser provisionados diretamente no banco de dados.",
      403,
    );
  }

  const emailNormalizado = email.trim().toLowerCase();
  const matriculaNormalizada = matricula.trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
    throw criarErro("Informe um e-mail válido.", 400);
  }

  if (senha.length < 8) {
    throw criarErro("A senha deve possuir pelo menos 8 caracteres.", 400);
  }

  const usuarioPorEmail =
    await usuarioRepository.buscarUsuarioPorEmail(emailNormalizado);

  if (usuarioPorEmail) {
    throw criarErro("Este e-mail já está cadastrado.", 409);
  }

  const usuarioPorMatricula =
    await usuarioRepository.buscarUsuarioPorMatricula(matriculaNormalizada);

  if (usuarioPorMatricula) {
    throw criarErro("Esta matrícula já está cadastrada.", 409);
  }

  // Criptografar senha
  const senhaHash = await bcrypt.hash(senha, 10);

  const novoUsuario = await usuarioRepository.cadastrarUsuario({
    nome: nome.trim(),
    email: emailNormalizado,
    matricula: matriculaNormalizada,
    unidade,
    perfil,
    senha_hash: senhaHash,
  });

  // Registrar auditoria
  await logsService.registrarLog({
    usuario_id: usuarioId,
    acao: "CADASTRAR",
    entidade: "usuario",
    entidade_id: novoUsuario.id,
    detalhes: {
      nome: novoUsuario.nome,
      email: novoUsuario.email,
      matricula: novoUsuario.matricula,
      unidade: novoUsuario.unidade,
      perfil: novoUsuario.perfil,
    },
  });

  return {
    id: novoUsuario.id,
    status: novoUsuario.ativo ? "ATIVO" : "PENDENTE",
    message: "Usuário cadastrado com sucesso.",
  };
}

// Atualizar usuário
export async function atualizarUsuario(
  id: number,
  dados: {
    nome?: string;
    email?: string;
    matricula?: string;
    unidade?: UnidadeFarmaceutica;
    perfil?: PerfilProfissional;
  },
  usuarioId: number | null,
) {
  if (!Number.isInteger(id) || id <= 0) {
    throw criarErro("ID de usuário inválido.", 400);
  }

  if (
    (dados.nome !== undefined && typeof dados.nome !== "string") ||
    (dados.email !== undefined && typeof dados.email !== "string") ||
    (dados.matricula !== undefined &&
      typeof dados.matricula !== "string") ||
    (dados.unidade !== undefined &&
      typeof dados.unidade !== "string") ||
    (dados.perfil !== undefined &&
      typeof dados.perfil !== "string")
  ) {
    throw criarErro("Preencha todos os campos obrigatórios.", 400);
  }

  const usuario = await usuarioRepository.buscarUsuarioPorId(id);

  if (!usuario) {
    throw criarErro("Usuário não encontrado.", 404);
  }

  if (!usuario.ativo) {
    throw criarErro("Não é possível atualizar um usuário desativado.", 400);
  }

  const nome =
    dados.nome !== undefined ? dados.nome.trim() : usuario.nome;
  const email =
    dados.email !== undefined
      ? dados.email.trim().toLowerCase()
      : usuario.email;
  const matricula =
    dados.matricula !== undefined
      ? dados.matricula.trim()
      : usuario.matricula ?? "";
  const unidade =
    dados.unidade !== undefined
      ? dados.unidade
      : usuario.unidade;
  const perfil =
    dados.perfil !== undefined
      ? dados.perfil
      : normalizarPerfil(usuario.perfil);

  if (!nome || !email || !matricula) {
    throw criarErro("Preencha todos os campos obrigatórios.", 400);
  }

  if (!validarUnidade(unidade)) {
    throw criarErro("Unidade farmacêutica inválida.", 400);
  }

  if (!validarPerfil(perfil)) {
    throw criarErro("Perfil profissional inválido.", 400);
  }

  if (
    dados.perfil !== undefined &&
    (perfil === "ADMIN" || perfil === "ADMINISTRADOR")
  ) {
    throw criarErro(
      "Não é permitido atribuir perfil administrativo por esta operação.",
      403,
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw criarErro("Informe um e-mail válido.", 400);
  }

  const emailExistente =
    await usuarioRepository.buscarUsuarioPorEmail(email);

  if (emailExistente && emailExistente.id !== id) {
    throw criarErro("Este e-mail já está sendo utilizado.", 409);
  }

  const matriculaExistente =
    await usuarioRepository.buscarUsuarioPorMatricula(matricula);

  if (matriculaExistente && matriculaExistente.id !== id) {
    throw criarErro("Esta matrícula já está sendo utilizada.", 409);
  }

  const usuarioAtualizado = await usuarioRepository.atualizarUsuario(id, {
    nome,
    email,
    matricula,
    unidade,
    perfil,
  });

  // Registrar auditoria
  await logsService.registrarLog({
    usuario_id: usuarioId,
    acao: "ATUALIZAR",
    entidade: "usuario",
    entidade_id: id,
    detalhes: {
      nome: usuarioAtualizado.nome,
      email: usuarioAtualizado.email,
      matricula: usuarioAtualizado.matricula,
      unidade: usuarioAtualizado.unidade,
      perfil: usuarioAtualizado.perfil,
    },
  });

  return dadosPublicos(usuarioAtualizado);
}

// Desativar usuário
export async function desativarUsuario(id: number, usuarioId: number | null) {
  if (!Number.isInteger(id) || id <= 0) {
    throw criarErro("ID de usuário inválido.", 400);
  }

  const usuario = await usuarioRepository.buscarUsuarioPorId(id);

  if (!usuario) {
    throw criarErro("Usuário não encontrado.", 404);
  }

  if (!usuario.ativo) {
    throw criarErro("Este usuário já está desativado.", 400);
  }

  const usuarioDesativado = await usuarioRepository.desativarUsuario(id);

  // Registrar auditoria
  await logsService.registrarLog({
    usuario_id: usuarioId,
    acao: "DESATIVAR",
    entidade: "usuario",
    entidade_id: id,
    detalhes: {
      nome: usuario.nome,
      email: usuario.email,
    },
  });

  return usuarioDesativado;
}

// Realizar login
export async function login(dados: { usuario: string; senha: string }) {
  const identificador =
    typeof dados.usuario === "string" ? dados.usuario.trim() : "";

  const senha = typeof dados.senha === "string" ? dados.senha : "";

  if (!identificador || !senha) {
    throw criarErro("Informe usuário e senha.", 400);
  }

  const identificadorNormalizado = identificador.includes("@")
    ? identificador.toLowerCase()
    : identificador;

  const usuario = await usuarioRepository.buscarUsuarioPorIdentificador(
    identificadorNormalizado,
  );

  if (!usuario || !usuario.ativo) {
    throw criarErro("Usuário ou senha incorretos.", 401);
  }

  // Verificar se a senha já está criptografada
  const senhaCriptografada = /^\$2[aby]\$/.test(usuario.senha_hash);

  let senhaValida = false;

  if (senhaCriptografada) {
    senhaValida = await bcrypt.compare(senha, usuario.senha_hash);
  } else {
    // Compatibilidade temporária com senhas antigas em texto puro
    senhaValida = senha === usuario.senha_hash;

    if (senhaValida) {
      const novoHash = await bcrypt.hash(senha, 10);

      await usuarioRepository.atualizarSenhaHash(usuario.id, novoHash);
    }
  }

  if (!senhaValida) {
    throw criarErro("Usuário ou senha incorretos.", 401);
  }

  // Registrar auditoria
  await logsService.registrarLog({
    usuario_id: usuario.id,
    acao: "LOGIN",
    entidade: "usuario",
    entidade_id: usuario.id,
    detalhes: {
      email: usuario.email,
      matricula: usuario.matricula,
    },
  });

  const usuarioPublico = dadosPublicos(usuario);

  // O FarmaHosp não utiliza token: o login retorna somente os dados públicos.
  return { usuario: usuarioPublico };
}
