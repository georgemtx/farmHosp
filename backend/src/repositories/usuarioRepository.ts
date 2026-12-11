import { pool } from "../config/db.js";

// Listar usuários
export async function listarUsuarios() {
  const resultado = await pool.query(
    `SELECT
      id,
      nome,
      email,
      matricula,
      unidade,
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

// Buscar usuário por matrícula
export async function buscarUsuarioPorMatricula(matricula: string) {
  const resultado = await pool.query(
    `SELECT *
     FROM usuarios
     WHERE matricula = $1`,
    [matricula],
  );

  return resultado.rows[0];
}

// Buscar usuário por e-mail ou matrícula
export async function buscarUsuarioPorIdentificador(
  identificador: string,
) {
  const resultado = await pool.query(
    `SELECT *
     FROM usuarios
     WHERE LOWER(TRIM(email)) = LOWER($1)
        OR TRIM(matricula) = $1
     LIMIT 1`,
    [identificador.trim()],
  );

  return resultado.rows[0];
}

// Cadastrar usuário
export async function cadastrarUsuario(dados: {
  nome: string;
  email: string;
  matricula: string;
  unidade: string;
  senha_hash: string;
  perfil: string;
}) {
  const resultado = await pool.query(
    `INSERT INTO usuarios
      (nome, email, matricula, unidade, senha_hash, perfil)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING
      id,
      nome,
      email,
      matricula,
      unidade,
      perfil,
      ativo,
      criado_em`,
    [
      dados.nome,
      dados.email,
      dados.matricula,
      dados.unidade,
      dados.senha_hash,
      dados.perfil,
    ],
  );

  return resultado.rows[0];
}

// Atualizar usuário
export async function atualizarUsuario(
  id: number,
  dados: {
    nome: string;
    email: string;
    matricula: string;
    unidade: string;
    perfil: string;
  },
) {
  const resultado = await pool.query(
    `UPDATE usuarios
     SET
       nome = $1,
       email = $2,
       matricula = $3,
       unidade = $4,
       perfil = $5,
       atualizado_em = CURRENT_TIMESTAMP
     WHERE id = $6
     RETURNING
       id,
       nome,
       email,
       matricula,
       unidade,
       perfil,
       ativo,
       criado_em`,
    [dados.nome, dados.email, dados.matricula, dados.unidade, dados.perfil, id],
  );

  return resultado.rows[0];
}

// Atualizar hash da senha
export async function atualizarSenhaHash(id: number, senhaHash: string) {
  await pool.query(
    `UPDATE usuarios
     SET
       senha_hash = $1,
       atualizado_em = CURRENT_TIMESTAMP
     WHERE id = $2`,
    [senhaHash, id],
  );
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
       matricula,
       unidade,
       perfil,
       ativo`,
    [id],
  );

  return resultado.rows[0];
}
