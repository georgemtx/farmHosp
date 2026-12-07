import { createHash } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import type { AuthUser } from "../domain/auth.js";
import * as repository from "../repositories/authRepository.js";

// Adiciona o usuario autenticado ao tipo Request do Express.
declare global {
  namespace Express {
    interface Request {
      authenticatedUser?: AuthUser;
    }
  }
}

// Aceita somente tokens Bearer no formato emitido pelo endpoint de login.
function readBearerToken(request: Request): string | undefined {
  const match = /^Bearer\s+([A-Za-z0-9_-]{40,})$/.exec(
    request.get("Authorization") ?? "",
  );
  return match?.[1];
}

// Consulta a sessao no banco e bloqueia tokens ausentes, expirados ou revogados.
export async function requireAuth(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  const token = readBearerToken(request);
  if (!token) {
    response.status(401).json({
      code: "NAO_AUTENTICADO",
      mensagem: "Entre no sistema para continuar.",
    });
    return;
  }

  try {
    // O token bruto nao e consultado no banco: a busca usa seu SHA-256.
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const user = await repository.findActiveSession(tokenHash);
    if (!user) {
      response.status(401).json({
        code: "SESSAO_INVALIDA",
        mensagem: "A sessão expirou ou foi revogada. Entre novamente.",
      });
      return;
    }
    request.authenticatedUser = user;
    next();
  } catch (error) {
    next(error);
  }
}

// Deve ser usado depois de requireAuth para restringir uma rota a administradores.
export function requireAdmin(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  if (request.authenticatedUser?.perfil !== "ADMINISTRADOR") {
    response.status(403).json({
      code: "ACESSO_NEGADO",
      mensagem: "Ação permitida somente para administradores.",
    });
    return;
  }
  next();
}
