import type { Request, Response, NextFunction } from "express";
import { pool } from "../config/db.js";
import {
  ErroTokenInvalido,
  validarToken,
} from "../services/jwtService.js";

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

export async function autenticar(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const autorizacao = req.header("authorization");
  const correspondencia = autorizacao?.match(/^Bearer\s+(.+)$/i);

  if (!correspondencia) {
    res.status(401).json({ erro: "Autenticação necessária." });
    return;
  }

  try {
    const identidade = validarToken(correspondencia[1]);
    const resultado = await pool.query<{
      id: number;
      perfil: PerfilProfissional;
    }>(
      `SELECT id, UPPER(perfil) AS perfil
       FROM usuarios
       WHERE id = $1 AND ativo = TRUE`,
      [identidade.id],
    );

    const usuario = resultado.rows[0];

    if (!usuario) {
      res.status(401).json({ erro: "Usuário não encontrado ou inativo." });
      return;
    }

    (req as RequestAutenticado).usuario = usuario;
    next();
  } catch (erro) {
    if (erro instanceof ErroTokenInvalido) {
      res.status(401).json({ erro: "Token inválido ou expirado." });
      return;
    }

    next(erro);
  }
}

export function somenteAdministrador(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const perfil = (req as RequestAutenticado).usuario?.perfil;

  if (perfil !== "ADMIN" && perfil !== "ADMINISTRADOR") {
    res.status(403).json({ erro: "Permissão insuficiente." });
    return;
  }

  next();
}
