// define as rotas de medicamentos.

import { Router } from "express";
import * as controller from "../controllers/medicamentoController.js";

const router = Router(); //organizador de endpoints da API

router.get("/", controller.listar);
router.post("/", controller.cadastrar);

export default router;
