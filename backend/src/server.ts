// Conecta os roteadores.

import express from "express";
import cors from "cors";
import type { ErrorRequestHandler } from "express";

// Routers
import medicamentoRouter from "./routers/medicamentoRouter.js";
import prescricaoRouter from "./routers/prescricaoRouter.js";
import dispensacaoRouter from "./routers/dispensacaoRouter.js";
import usuarioRouter from "./routers/usuarioRouter.js";
import logsRouter from "./routers/logsRouter.js";

const app = express();

app.use(express.json());

const origensPermitidas = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.FRONTEND_URL
    ? [process.env.FRONTEND_URL.replace(/\/+$/, "")]
    : []),
]);

app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, !origin || origensPermitidas.has(origin));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "Idempotency-Key"],
  }),
);
// Rotas da API
app.use("/api/medicamentos", medicamentoRouter);
app.use("/api/prescricoes", prescricaoRouter);
app.use("/api/dispensacoes", dispensacaoRouter);
app.use("/api/usuarios", usuarioRouter);
app.use("/api/logs", logsRouter);

app.use((_req, res) => {
  res.status(404).json({ erro: "Rota não encontrada." });
});

const errorHandler: ErrorRequestHandler = (
  erro,
  _req,
  res,
  _next,
) => {
  console.error("Erro interno da API:", erro);
  res.status(500).json({ erro: "Erro interno da API." });
};

app.use(errorHandler);

const PORT = process.env.PORT || 3000;

app.listen(Number(PORT), "0.0.0.0", () => {
  console.log(`API FarmaHosp rodando na porta ${PORT}`);
});
