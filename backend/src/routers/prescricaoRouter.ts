import { Router } from "express";
import * as controller from "../controllers/prescricaoController.js";
import { autenticar } from "../middlewares/autenticacao.js";

const router = Router();

router.use(autenticar);

router.get("/", controller.listar);

export default router;
