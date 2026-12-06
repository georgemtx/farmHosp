import type { Request, Response } from "express";
import * as service from "../services/medicamentoService.js";

export async function listar(req: Request, res: Response) {
  try {
    const resultado = await service.listarMedicamentos();
    res.json(resultado);
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao buscar medicamentos.",
    });
  }
}

export async function cadastrar(req: Request, res: Response) {
  try {
    const resultado = await service.cadastrarMedicamento(req.body);
    res.status(201).json(resultado);
  } catch (erro) {
    const erroApp = erro as Error & { statusCode?: number };

    res.status(erroApp.statusCode || 500).json({
      erro: erroApp.message || "Erro ao cadastrar medicamento.",
    });
  }
}
