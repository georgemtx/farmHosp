import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import * as usuarioRepository from "../repositories/usuarioRepository.js";
import * as logsService from "./logsService.js";

// Obter chave secreta do JWT
function obterJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET não definida.");
  }

  return secret;
}

// Criar erros da aplicação
function criarErro(mensagem: string, statusCode: number) {
  return Object.assign(new Error(mensagem), { statusCode });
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

  const { senha_hash, ...dadosUsuario } = usuario;

  return dadosUsuario;
}

// Cadastrar usuário
export async function cadastrarUsuario(
  dados: {
    nome: string;
    email: string;
    senha: string;
    perfil: string;
  },
  usuarioId: number,
) {
  const { nome, email, senha, perfil } = dados;

  if (
    typeof nome !== "string" ||
    typeof email !== "string" ||
    typeof senha !== "string" ||
    typeof perfil !== "string" ||
    !nome.trim() ||
    !email.trim() ||
    !senha
  ) {
    throw criarErro("Preencha todos os campos obrigatórios.", 400);
  }

  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    throw criarErro("Usuário responsável inválido.", 400);
  }

  const emailNormalizado = email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
    throw criarErro("Informe um e-mail válido.", 400);
  }

  if (senha.length < 8) {
    throw criarErro("A senha deve possuir pelo menos 8 caracteres.", 400);
  }

  if (!["farmaceutico", "administrador"].includes(perfil)) {
    throw criarErro("Perfil de usuário inválido.", 400);
  }

  const usuarioExistente =
    await usuarioRepository.buscarUsuarioPorEmail(emailNormalizado);

  if (usuarioExistente) {
    throw criarErro("Este e-mail já está cadastrado.", 409);
  }

  const senhaHash = await bcrypt.hash(senha, 10);

  const novoUsuario = await usuarioRepository.cadastrarUsuario({
    nome: nome.trim(),
    email: emailNormalizado,
    senha_hash: senhaHash,
    perfil,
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
      perfil: novoUsuario.perfil,
    },
  });

  return novoUsuario;
}

// Atualizar usuário
export async function atualizarUsuario(
  id: number,
  dados: {
    nome: string;
    email: string;
    perfil: string;
  },
  usuarioId: number,
) {
  if (!Number.isInteger(id) || id <= 0) {
    throw criarErro("ID de usuário inválido.", 400);
  }

  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    throw criarErro("Usuário responsável inválido.", 400);
  }

  const { nome, email, perfil } = dados;

  if (
    typeof nome !== "string" ||
    typeof email !== "string" ||
    typeof perfil !== "string" ||
    !nome.trim() ||
    !email.trim()
  ) {
    throw criarErro("Nome e e-mail são obrigatórios.", 400);
  }

  if (!["farmaceutico", "administrador"].includes(perfil)) {
    throw criarErro("Perfil de usuário inválido.", 400);
  }

  const usuario = await usuarioRepository.buscarUsuarioPorId(id);

  if (!usuario) {
    throw criarErro("Usuário não encontrado.", 404);
  }

  if (!usuario.ativo) {
    throw criarErro("Não é possível atualizar um usuário desativado.", 400);
  }

  const emailNormalizado = email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
    throw criarErro("Informe um e-mail válido.", 400);
  }

  const emailExistente =
    await usuarioRepository.buscarUsuarioPorEmail(emailNormalizado);

  if (emailExistente && emailExistente.id !== id) {
    throw criarErro("Este e-mail já está sendo utilizado.", 409);
  }

  const usuarioAtualizado = await usuarioRepository.atualizarUsuario(id, {
    nome: nome.trim(),
    email: emailNormalizado,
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
      perfil: usuarioAtualizado.perfil,
    },
  });

  return usuarioAtualizado;
}

// Desativar usuário
export async function desativarUsuario(id: number, usuarioId: number) {
  if (!Number.isInteger(id) || id <= 0) {
    throw criarErro("ID de usuário inválido.", 400);
  }

  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    throw criarErro("Usuário responsável inválido.", 400);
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
export async function login(dados: { email: string; senha: string }) {
  const email =
    typeof dados.email === "string" ? dados.email.trim().toLowerCase() : "";

  const senha = typeof dados.senha === "string" ? dados.senha : "";

  if (!email || !senha) {
    throw criarErro("Informe e-mail e senha.", 400);
  }

  const usuario = await usuarioRepository.buscarUsuarioPorEmail(email);

  if (!usuario || !usuario.ativo) {
    throw criarErro("E-mail ou senha incorretos.", 401);
  }

  const senhaValida = await bcrypt.compare(senha, usuario.senha_hash);

  if (!senhaValida) {
    throw criarErro("E-mail ou senha incorretos.", 401);
  }

  const token = jwt.sign(
    {
      id: usuario.id,
      perfil: usuario.perfil,
    },
    obterJwtSecret(),
    {
      expiresIn: "8h",
    },
  );

  // Registrar auditoria
  await logsService.registrarLog({
    usuario_id: usuario.id,
    acao: "LOGIN",
    entidade: "usuario",
    entidade_id: usuario.id,
    detalhes: {
      email: usuario.email,
    },
  });

  return {
    mensagem: "Login realizado com sucesso.",
    token,
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      perfil: usuario.perfil,
    },
  };
}
