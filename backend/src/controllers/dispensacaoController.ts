import type { Request, Response } from "express";

import * as service from "../services/dispensacaoService.js";

import type { RequestAutenticado } from "../middlewares/autenticacao.js";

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
    const requisicao = req as RequestAutenticado;

    if (!requisicao.usuario) {
      return res.status(401).json({
        erro: "Usuário não autenticado.",
      });
    }

    const resultado = await service.realizarDispensacao(
      req.body,
      requisicao.usuario.id,
    );

    res.status(201).json(resultado);
  } catch (erro) {
    const erroApp = erro as Error & { statusCode?: number };

    res.status(erroApp.statusCode || 500).json({
      erro: erroApp.message || "Erro ao realizar a dispensação.",
    });
  }
}
