import { Router } from "express";
import * as controller from "../controllers/logsController.js";

const router = Router();

router.get("/", controller.listar);

export default router;
