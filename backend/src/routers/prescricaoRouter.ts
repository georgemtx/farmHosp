//define as rotas de prescrições

import { Router } from "express";
import * as controller from "../controllers/prescricaoController.js";

const router = Router();

router.get("/", controller.listar);

export default router;
