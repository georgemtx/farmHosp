import { Router } from "express";

import * as controller from "../controllers/dispensacaoController.js";

import { autenticar } from "../middlewares/autenticacao.js";

const router = Router();

// Todas as rotas exigem autenticação
router.use(autenticar);

// Listar dispensações
router.get("/", controller.listar);

// Realizar dispensação
router.post("/", controller.cadastrar);

export default router;
