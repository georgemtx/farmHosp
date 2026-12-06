import type { Request, Response } from "express";
import * as service from "../services/dispensacaoService.js";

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

export async function cadastrar(req: Request, res: Response) {
  try {
    const resultado = await service.realizarDispensacao(req.body);

    res.status(201).json(resultado);
  } catch (erro) {
    const erroApp = erro as Error & { statusCode?: number };

    res.status(erroApp.statusCode || 500).json({
      erro: erroApp.message || "Erro ao realizar a dispensação.",
    });
  }
}
