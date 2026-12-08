import { Router } from "express";

import * as controller from "../controllers/usuarioController.js";

import {
  autenticar,
  somenteAdministrador,
} from "../middlewares/autenticacao.js";

const router = Router();

// Login público
router.post("/login", controller.login);

// A partir daqui, exige autenticação
router.use(autenticar);

// Consultar usuários
router.get("/", controller.listar);
router.get("/:id", controller.buscar);

// Operações exclusivas do administrador
router.use(somenteAdministrador);

router.post("/", controller.cadastrar);
router.put("/:id", controller.atualizar);
router.patch("/:id/desativar", controller.desativar);

export default router;
