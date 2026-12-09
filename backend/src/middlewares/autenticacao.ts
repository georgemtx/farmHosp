import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// Perfis profissionais
export type PerfilProfissional =
  | "FARMACEUTICO"
  | "ENFERMEIRO"
  | "TECNICO_ENFERMAGEM"
  | "MEDICO"
  | "ADMIN"
  | "ADMINISTRADOR";

// Dados do usuário autenticado
export interface UsuarioAutenticado {
  id: number;
  perfil: PerfilProfissional;
}

// Extensão dos dados da requisição
export interface RequestAutenticado extends Request {
  usuario?: UsuarioAutenticado;
}

// Obter chave secreta do JWT
function obterJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET não definida.");
  }

  return secret;
}

// Verificar autenticação
export function autenticar(req: Request, res: Response, next: NextFunction) {
  const autorizacao = req.headers.authorization;

  if (!autorizacao || !autorizacao.startsWith("Bearer ")) {
    return res.status(401).json({
      erro: "Token de autenticação não informado.",
    });
  }

  const token = autorizacao.slice(7).trim();

  if (!token) {
    return res.status(401).json({
      erro: "Token de autenticação inválido.",
    });
  }

  try {
    const payload = jwt.verify(token, obterJwtSecret());

    const perfisValidos: PerfilProfissional[] = [
      "FARMACEUTICO",
      "ENFERMEIRO",
      "TECNICO_ENFERMAGEM",
      "MEDICO",
      "ADMIN",
      "ADMINISTRADOR",
    ];

    if (
      typeof payload === "string" ||
      !Number.isInteger(payload.id) ||
      (payload.id as number) <= 0 ||
      !perfisValidos.includes(payload.perfil as PerfilProfissional)
    ) {
      return res.status(401).json({
        erro: "Token de autenticação inválido.",
      });
    }

    (req as RequestAutenticado).usuario = {
      id: payload.id as number,
      perfil: payload.perfil as PerfilProfissional,
    };

    next();
  } catch {
    return res.status(401).json({
      erro: "Token inválido ou expirado.",
    });
  }
}

// Verificar se o usuário é administrador
export function somenteAdministrador(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const usuario = (req as RequestAutenticado).usuario;

  if (!usuario || !["ADMIN", "ADMINISTRADOR"].includes(usuario.perfil)) {
    return res.status(403).json({
      erro: "Acesso permitido somente para administradores.",
    });
  }

  next();
}
