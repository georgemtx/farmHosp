// Conecta os roteadores.

import express from "express";
import cors from "cors";

// Routers
import medicamentoRouter from "./routers/medicamentoRouter.js";
import prescricaoRouter from "./routers/prescricaoRouter.js";
import dispensacaoRouter from "./routers/dispensacaoRouter.js";
import usuarioRouter from "./routers/usuarioRouter.js";
import logsRouter from "./routers/logsRouter.js";

const app = express();

app.use(express.json());

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
    ],
  }),
);

// Rotas da API
app.use("/api/medicamentos", medicamentoRouter);
app.use("/api/prescricoes", prescricaoRouter);
app.use("/api/dispensacoes", dispensacaoRouter);
app.use("/api/usuarios", usuarioRouter);
app.use("/api/logs", logsRouter);

const PORT = process.env.PORT || 3000;

app.listen(Number(PORT), "0.0.0.0", () => {
  console.log(`API FarmaHosp rodando na porta ${PORT}`);
});
