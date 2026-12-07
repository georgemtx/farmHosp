import { Router } from "express";
import * as controller from "../controllers/authController.js";
import { requireAdmin, requireAuth } from "../middlewares/authMiddleware.js";

const router = Router();

// Cadastro e login sao publicos; o restante requer sessao valida.
router.post("/register", controller.register);
router.post("/login", controller.login);
router.post("/logout", requireAuth, controller.logout);
router.get("/me", requireAuth, controller.me);

// A fila e a decisao de aprovacao sao exclusivas de administradores autenticados.
router.get("/admin/pending", requireAuth, requireAdmin, controller.listPending);
router.patch(
  "/admin/users/:id/decision",
  requireAuth,
  requireAdmin,
  controller.decideUser,
);

export default router;
