import type { Request, Response, NextFunction } from "express";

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
 * O projeto foi configurado para não utilizar token ou sessão autenticada
 * no backend. Este middleware permanece apenas para compatibilidade com
 * as rotas existentes e permite a requisição sem validar Authorization.
 */
export function autenticar(
  _req: Request,
  _res: Response,
  next: NextFunction,
): void {
  next();
}

/**
 * Não há controle de perfil no servidor enquanto a API estiver sem
 * autenticação. A interface pode continuar organizando as telas por perfil,
 * mas isso não constitui uma barreira de segurança na API.
 */
export function somenteAdministrador(
  _req: Request,
  _res: Response,
  next: NextFunction,
): void {
  next();
}
