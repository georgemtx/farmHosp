import type { Request, Response } from "express";

import * as service from "../services/logsService.js";

// Listar registros de auditoria
export async function listar(req: Request, res: Response) {
  try {
    const limiteInformado = req.query.limite;

    const limite =
      limiteInformado === undefined ? 100 : Number(limiteInformado);

    const resultado = await service.listarLogs(limite);

    res.json(resultado);
  } catch (erro) {
    const erroApp = erro as Error & {
      statusCode?: number;
    };

    res.status(erroApp.statusCode || 500).json({
      erro: erroApp.message || "Erro ao consultar os logs de auditoria.",
    });
  }
}
