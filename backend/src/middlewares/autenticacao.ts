import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// Dados do usuário autenticado
export interface UsuarioAutenticado {
  id: number;
  perfil: "farmaceutico" | "administrador";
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

    if (
      typeof payload === "string" ||
      !Number.isInteger(payload.id) ||
      (payload.id as number) <= 0 ||
      !["farmaceutico", "administrador"].includes(payload.perfil as string)
    ) {
      return res.status(401).json({
        erro: "Token de autenticação inválido.",
      });
    }

    (req as RequestAutenticado).usuario = {
      id: payload.id as number,
      perfil: payload.perfil as "farmaceutico" | "administrador",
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

  if (!usuario || usuario.perfil !== "administrador") {
    return res.status(403).json({
      erro: "Acesso permitido somente para administradores.",
    });
  }

  next();
}
