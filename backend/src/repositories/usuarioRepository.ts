import { pool } from "../config/db.js";

// Listar usuários
export async function listarUsuarios() {
  const resultado = await pool.query(
    `SELECT
      id,
      nome,
      email,
      perfil,
      ativo,
      criado_em
     FROM usuarios
     ORDER BY nome`,
  );

  return resultado.rows;
}

// Buscar usuário por ID
export async function buscarUsuarioPorId(id: number) {
  const resultado = await pool.query(
    `SELECT *
     FROM usuarios
     WHERE id = $1`,
    [id],
  );

  return resultado.rows[0];
}

// Buscar usuário por e-mail
export async function buscarUsuarioPorEmail(email: string) {
  const resultado = await pool.query(
    `SELECT *
     FROM usuarios
     WHERE email = $1`,
    [email],
  );

  return resultado.rows[0];
}

// Cadastrar usuário
export async function cadastrarUsuario(dados: {
  nome: string;
  email: string;
  senha_hash: string;
  perfil: string;
}) {
  const resultado = await pool.query(
    `INSERT INTO usuarios
      (nome, email, senha_hash, perfil)
     VALUES ($1, $2, $3, $4)
     RETURNING
      id,
      nome,
      email,
      perfil,
      ativo,
      criado_em`,
    [dados.nome, dados.email, dados.senha_hash, dados.perfil],
  );

  return resultado.rows[0];
}

// Atualizar usuário
export async function atualizarUsuario(
  id: number,
  dados: {
    nome: string;
    email: string;
    perfil: string;
  },
) {
  const resultado = await pool.query(
    `UPDATE usuarios
     SET
       nome = $1,
       email = $2,
       perfil = $3,
       atualizado_em = CURRENT_TIMESTAMP
     WHERE id = $4
     RETURNING
       id,
       nome,
       email,
       perfil,
       ativo,
       criado_em`,
    [dados.nome, dados.email, dados.perfil, id],
  );

  return resultado.rows[0];
}

// Desativar usuário
export async function desativarUsuario(id: number) {
  const resultado = await pool.query(
    `UPDATE usuarios
     SET
       ativo = FALSE,
       atualizado_em = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING
       id,
       nome,
       email,
       perfil,
       ativo`,
    [id],
  );

  return resultado.rows[0];
}
