//conecta os roteadores.

import express from "express";

// Routers
import medicamentoRouter from "./routers/medicamentoRouter.js";
import prescricaoRouter from "./routers/prescricaoRouter.js";
import dispensacaoRouter from "./routers/dispensacaoRouter.js";

const app = express();

app.use(express.json());

// Rotas da API (toda requisição com estas URL são encaminhadas para o roteador)
app.use("/api/medicamentos", medicamentoRouter);
app.use("/api/prescricoes", prescricaoRouter);
app.use("/api/dispensacoes", dispensacaoRouter);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API FarmaHosp disponível em http://localhost:${PORT}`);
});
