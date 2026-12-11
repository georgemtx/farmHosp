import type { Request, Response } from "express";
import * as service from "../services/medicamentoService.js";
import type { RequestAutenticado } from "../middlewares/autenticacao.js";
import { responderErro } from "./responderErro.js";

export async function listar(_req: Request, res: Response) {
  try {
    const resultado = await service.listarMedicamentos();
    res.json(resultado);
  } catch (erro) {
    console.error("Erro ao buscar medicamentos:", erro);

    res.status(500).json({
      erro: "Erro ao buscar medicamentos.",
    });
  }
}

export async function cadastrar(req: Request, res: Response) {
  try {
    const usuarioId = (req as RequestAutenticado).usuario?.id ?? null;
    const resultado = await service.cadastrarMedicamento(req.body, usuarioId);
    res.status(201).json(resultado);
  } catch (erro) {
    responderErro(res, erro, "Erro ao cadastrar medicamento.");
  }
}

export async function atualizar(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const usuarioId = (req as RequestAutenticado).usuario?.id ?? null;
    const resultado = await service.atualizarMedicamento(id, req.body, usuarioId);

    res.json(resultado);
  } catch (erro) {
    responderErro(res, erro, "Erro ao atualizar medicamento.");
  }
}
