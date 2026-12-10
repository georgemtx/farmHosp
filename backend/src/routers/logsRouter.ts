import { Router } from "express";
import * as controller from "../controllers/logsController.js";
import {
  autenticar,
  somenteAdministrador,
} from "../middlewares/autenticacao.js";

const router = Router();

router.use(autenticar);
router.use(somenteAdministrador);

router.get("/", controller.listar);

export default router;
