import { Router } from "express";
import * as controller from "../controllers/dispensacaoController.js";
import { autenticar } from "../middlewares/autenticacao.js";

const router = Router();

router.use(autenticar);

router.get("/", controller.listar);
router.post("/", controller.cadastrar);

export default router;
