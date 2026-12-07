import type { NextFunction, Request, Response } from "express";
import * as service from "../services/authService.js";
import { AuthError } from "../utils/authValidation.js";

// Extrai o token para que o logout possa revogar exatamente a sessao apresentada.
function bearerToken(request: Request): string | undefined {
  return /^Bearer\s+([A-Za-z0-9_-]{40,})$/.exec(
    request.get("Authorization") ?? "",
  )?.[1];
}

// Controller de cadastro: traduz sucesso para HTTP 201 e encaminha falhas ao handler global.
export async function register(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const usuario = await service.register(request.body);
    response.status(201).json({
      mensagem: "Cadastro recebido e aguardando aprovação.",
      usuario,
    });
  } catch (error) {
    next(error);
  }
}

// Controller de login: devolve usuario publico, token e tempo de validade.
export async function login(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    response.json(await service.login(request.body));
  } catch (error) {
    next(error);
  }
}

// Encerra somente a sessao associada ao token recebido.
export async function logout(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  const token = bearerToken(request);
  if (!token) {
    next(new AuthError("Token de sessão ausente.", 401, "NAO_AUTENTICADO"));
    return;
  }
  try {
    await service.logout(token);
    response.json({ mensagem: "Sessão encerrada." });
  } catch (error) {
    next(error);
  }
}

// O middleware requireAuth preenche authenticatedUser antes de chegar aqui.
export function me(request: Request, response: Response) {
  response.json({ usuario: request.authenticatedUser });
}

// Endpoint administrativo para revisar a fila de cadastros pendentes.
export async function listPending(
  _request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    response.json({ usuarios: await service.listPending() });
  } catch (error) {
    next(error);
  }
}

// Converte o parametro da URL e encaminha a decisao para as regras do service.
export async function decideUser(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  const userId =
    typeof request.params.id === "string" ? request.params.id : "";
  try {
    const usuario = await service.decideUser(userId, request.body);
    response.json({ mensagem: "Cadastro atualizado.", usuario });
  } catch (error) {
    next(error);
  }
}
