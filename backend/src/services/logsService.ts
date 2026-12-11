import * as repository from "../repositories/logsRepository.js";

import type { DadosLog } from "../repositories/logsRepository.js";

import type { PoolClient } from "pg";

// Registrar auditoria
export async function registrarLog(dados: DadosLog) {
  if (!dados.acao?.trim() || !dados.entidade?.trim()) {
    throw new Error(
      "Ação e entidade são obrigatórias para registrar auditoria.",
    );
  }

  return repository.registrarLog({
    ...dados,
    acao: dados.acao.trim().toUpperCase(),
    entidade: dados.entidade.trim().toLowerCase(),
  });
}

// Registrar auditoria dentro de uma transação
export async function registrarLogComClient(
  client: PoolClient,
  dados: DadosLog,
) {
  if (!dados.acao?.trim() || !dados.entidade?.trim()) {
    throw new Error(
      "Ação e entidade são obrigatórias para registrar auditoria.",
    );
  }

  return repository.registrarLogComClient(client, {
    ...dados,
    acao: dados.acao.trim().toUpperCase(),
    entidade: dados.entidade.trim().toLowerCase(),
  });
}

// Listar auditoria
export async function listarLogs(limite = 100) {
  if (!Number.isInteger(limite) || limite < 1 || limite > 500) {
    throw Object.assign(new Error("O limite deve estar entre 1 e 500."), {
      statusCode: 400,
    });
  }

  return repository.listarLogs(limite);
}
