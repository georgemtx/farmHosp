import { Router } from "express";

import * as controller from "../controllers/logsController.js";

import {
  autenticar,
  somenteAdministrador,
} from "../middlewares/autenticacao.js";

const router = Router();

// Exigir autenticação e perfil de administrador
router.use(autenticar, somenteAdministrador);

// Consultar registros de auditoria
router.get("/", controller.listar);

export default router;
