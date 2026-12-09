import { Router } from "express";

import * as controller from "../controllers/usuarioController.js";

const router = Router();

// Login
router.post("/login", controller.login);

// Consultar usuários
router.get("/", controller.listar);
router.get("/:id", controller.buscar);

// Cadastrar, atualizar e desativar usuários
router.post("/", controller.cadastrar);
router.put("/:id", controller.atualizar);
router.patch("/:id/desativar", controller.desativar);

export default router;
