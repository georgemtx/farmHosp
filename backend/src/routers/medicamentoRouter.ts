import { Router } from "express";

import * as controller from "../controllers/medicamentoController.js";

import { autenticar } from "../middlewares/autenticacao.js";

const router = Router();

// Listar medicamentos
router.get("/", controller.listar);

// Cadastrar medicamento exige autenticação
router.post("/", autenticar, controller.cadastrar);

export default router;
