//define as rotas de dispensações

import { Router } from "express";
import * as controller from "../controllers/dispensacaoController.js";

const router = Router();

router.get("/", controller.listar);
router.post("/", controller.cadastrar);

export default router;
