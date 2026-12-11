import type { Response } from "express";

interface ErroAplicacao extends Error {
  statusCode?: number;
}

export function responderErro(
  res: Response,
  erro: unknown,
  mensagemPadrao: string,
): void {
  const erroAplicacao =
    erro && typeof erro === "object"
      ? (erro as ErroAplicacao)
      : null;
  const statusCode = erroAplicacao?.statusCode;

  if (
    statusCode === 400 ||
    statusCode === 401 ||
    statusCode === 403 ||
    statusCode === 404 ||
    statusCode === 409
  ) {
    res.status(statusCode).json({
      erro: erroAplicacao?.message || mensagemPadrao,
    });
    return;
  }

  res.status(500).json({ erro: mensagemPadrao });
}
