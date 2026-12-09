import type { Request, Response } from "express";

import * as service from "../services/dispensacaoService.js";

// Listar dispensações
export async function listar(req: Request, res: Response) {
  try {
    const resultado = await service.listarDispensacoes();

    res.json(resultado);
  } catch (erro) {
    console.error("Erro ao buscar dispensação:", erro);

    res.status(500).json({
      erro: "Erro ao buscar histórico.",
    });
  }
}

// Cadastrar dispensação
export async function cadastrar(req: Request, res: Response) {
  try {
    const idInformado = req.header("x-usuario-id");
    const usuarioId = idInformado ? Number(idInformado) : null;

    const usuarioResponsavel =
      usuarioId !== null && Number.isInteger(usuarioId) && usuarioId > 0
        ? usuarioId
        : null;

    const resultado = await service.realizarDispensacao(
      req.body,
      usuarioResponsavel,
    );

    res.status(201).json(resultado);
  } catch (erro) {
    const erroApp = erro as Error & { statusCode?: number };

    res.status(erroApp.statusCode || 500).json({
      erro: erroApp.message || "Erro ao realizar a dispensação.",
    });
  }
}
