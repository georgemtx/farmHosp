import { Router } from "express";
import * as controller from "../controllers/medicamentoController.js";
import { autenticar } from "../middlewares/autenticacao.js";

const router = Router();

router.use(autenticar);

router.get("/", controller.listar);
router.post("/", controller.cadastrar);
router.put("/:id", controller.atualizar);

export default router;
