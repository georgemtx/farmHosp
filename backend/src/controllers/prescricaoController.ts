import type { Request, Response } from "express";
import * as service from "../services/prescricaoService.js";

export async function listar(req: Request, res: Response) {
  try {
    const resultado = await service.listarPrescricoes();
    res.json(resultado);
  } catch (erro) {
    console.error("Erro ao buscar prescrições:", erro);

    res.status(500).json({
      erro: "Erro ao buscar prescrições.",
    });
  }
}
