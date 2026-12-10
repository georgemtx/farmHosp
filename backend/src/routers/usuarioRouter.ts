import { Router } from "express";

import * as controller from "../controllers/usuarioController.js";
import {
  autenticar,
  somenteAdministrador,
} from "../middlewares/autenticacao.js";

const router = Router();

// Login
router.post("/login", controller.login);
router.post("/", controller.cadastrar);

router.use(autenticar);
router.use(somenteAdministrador);

// Consultar usuários
router.get("/", controller.listar);
router.get("/:id", controller.buscar);

// Cadastrar, atualizar e desativar usuários
router.put("/:id", controller.atualizar);
router.patch("/:id/desativar", controller.desativar);

export default router;
