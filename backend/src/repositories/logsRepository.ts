import { pool } from "../config/db.js";
import type { PoolClient } from "pg";

// Dados necessários para registrar uma auditoria
export interface DadosLog {
  usuario_id: number | null;
  acao: string;
  entidade: string;
  entidade_id?: number | null;
  detalhes?: Record<string, unknown> | null;
}

// Registrar log usando a conexão padrão
export async function registrarLog(dados: DadosLog) {
  const resultado = await pool.query(
    `INSERT INTO logs_auditoria
      (usuario_id, acao, entidade, entidade_id, detalhes)
     VALUES ($1, $2, $3, $4, $5::jsonb)
     RETURNING
      id,
      usuario_id,
      acao,
      entidade,
      entidade_id,
      detalhes,
      criado_em`,
    [
      dados.usuario_id,
      dados.acao,
      dados.entidade,
      dados.entidade_id ?? null,
      dados.detalhes ? JSON.stringify(dados.detalhes) : null,
    ],
  );

  return resultado.rows[0];
}

// Registrar log dentro de uma transação
export async function registrarLogComClient(
  client: PoolClient,
  dados: DadosLog,
) {
  const resultado = await client.query(
    `INSERT INTO logs_auditoria
      (usuario_id, acao, entidade, entidade_id, detalhes)
     VALUES ($1, $2, $3, $4, $5::jsonb)
     RETURNING
      id,
      usuario_id,
      acao,
      entidade,
      entidade_id,
      detalhes,
      criado_em`,
    [
      dados.usuario_id,
      dados.acao,
      dados.entidade,
      dados.entidade_id ?? null,
      dados.detalhes ? JSON.stringify(dados.detalhes) : null,
    ],
  );

  return resultado.rows[0];
}

// Listar os registros mais recentes
export async function listarLogs(limite: number) {
  const resultado = await pool.query(
    `SELECT
       la.id,
       la.usuario_id,
       u.nome AS usuario_nome,
       la.acao,
       la.entidade,
       la.entidade_id,
       la.detalhes,
       la.criado_em

     FROM logs_auditoria la

     LEFT JOIN usuarios u
       ON u.id = la.usuario_id

     ORDER BY la.criado_em DESC, la.id DESC

     LIMIT $1`,
    [limite],
  );

  return resultado.rows;
}
