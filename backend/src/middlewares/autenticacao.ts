import type { Request, Response, NextFunction } from "express";
import { pool } from "../config/db.js";

export type PerfilProfissional =
  | "FARMACEUTICO"
  | "ENFERMEIRO"
  | "TECNICO_ENFERMAGEM"
  | "MEDICO"
  | "ADMIN"
  | "ADMINISTRADOR";

export interface UsuarioAutenticado {
  id: number;
  perfil: PerfilProfissional;
}

export interface RequestAutenticado extends Request {
  usuario?: UsuarioAutenticado;
}

/**
 * Identifica o usuário informado pelo frontend para fins de auditoria.
 * Não utiliza token. O cabeçalho não é um mecanismo de autenticação segura:
 * qualquer cliente HTTP pode alterá-lo. A API apenas confirma que o ID existe
 * e pertence a um usuário ativo antes de associá-lo aos registros de auditoria.
 */
export async function autenticar(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const usuarioIdInformado = req.header("x-usuario-id");

  if (!usuarioIdInformado) {
    next();
    return;
  }

  if (!/^\d+$/.test(usuarioIdInformado)) {
    res.status(400).json({ erro: "Identificador de usuário inválido." });
    return;
  }

  try {
    const resultado = await pool.query<{
      id: number;
      perfil: PerfilProfissional;
    }>(
      `SELECT id, UPPER(perfil) AS perfil
       FROM usuarios
       WHERE id = $1 AND ativo = TRUE`,
      [Number(usuarioIdInformado)],
    );

    const usuario = resultado.rows[0];

    if (!usuario) {
      res.status(401).json({ erro: "Usuário informado não encontrado ou inativo." });
      return;
    }

    (req as RequestAutenticado).usuario = usuario;
    next();
  } catch (erro) {
    next(erro);
  }
}

/**
 * Mantido para compatibilidade com as rotas existentes.
 * A identificação por x-usuario-id serve somente para auditoria e não deve
 * ser tratada como autorização administrativa.
 */
export function somenteAdministrador(
  _req: Request,
  _res: Response,
  next: NextFunction,
): void {
  next();
}
