// Conecta os roteadores.

import express from "express";
import cors from "cors";

// Routers
import medicamentoRouter from "./routers/medicamentoRouter.js";
import prescricaoRouter from "./routers/prescricaoRouter.js";
import dispensacaoRouter from "./routers/dispensacaoRouter.js";
import usuarioRouter from "./routers/usuarioRouter.js";

const app = express();

app.use(express.json());

app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  }),
);

// Rotas da API
app.use("/api/medicamentos", medicamentoRouter);
app.use("/api/prescricoes", prescricaoRouter);
app.use("/api/dispensacoes", dispensacaoRouter);
app.use("/api/usuarios", usuarioRouter);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API FarmaHosp disponível em http://localhost:${PORT}`);
});
