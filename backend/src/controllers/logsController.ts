import type { Request, Response } from "express";

import * as service from "../services/logsService.js";
import { responderErro } from "./responderErro.js";

// Listar registros de auditoria
export async function listar(req: Request, res: Response) {
  try {
    const limiteInformado = req.query.limite;

    const limite =
      limiteInformado === undefined ? 100 : Number(limiteInformado);

    const resultado = await service.listarLogs(limite);

    res.json(resultado);
  } catch (erro) {
    responderErro(res, erro, "Erro ao consultar os logs de auditoria.");
  }
}
