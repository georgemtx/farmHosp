// Configura o Express, conecta os roteadores e aplica protecao comum nas APIs.

import express from "express";
import cors from "cors";

// Routers
import authRouter from "./routers/authRouter.js";
import medicamentoRouter from "./routers/medicamentoRouter.js";
import prescricaoRouter from "./routers/prescricaoRouter.js";
import dispensacaoRouter from "./routers/dispensacaoRouter.js";
import { requireAuth } from "./middlewares/authMiddleware.js";
import { AuthError } from "./utils/authValidation.js";

const app = express();

// Limita o tamanho do JSON para nao aceitar corpos de requisicao excessivos.
app.use(express.json({ limit: "16kb" }));
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  }),
);

// Cadastro e login sao publicos; as rotas administrativas validam seus proprios requisitos.
app.use("/api/auth", authRouter);

// Dados operacionais so podem ser acessados por uma sessao autenticada.
app.use("/api/medicamentos", requireAuth, medicamentoRouter);
app.use("/api/prescricoes", requireAuth, prescricaoRouter);
app.use("/api/dispensacoes", requireAuth, dispensacaoRouter);

// Converte erros conhecidos em respostas documentadas e oculta detalhes internos do cliente.
app.use(
  (
    error: unknown,
    _request: express.Request,
    response: express.Response,
    _next: express.NextFunction,
  ) => {
    if (error instanceof AuthError) {
      response.status(error.statusCode).json({
        code: error.code,
        mensagem: error.message,
      });
      return;
    }
    console.error(
      "Erro interno na API:",
      error instanceof Error ? error.message : "erro desconhecido",
    );
    response.status(500).json({
      code: "ERRO_INTERNO",
      mensagem: "Ocorreu um erro interno.",
    });
  },
);

// Porta configuravel por ambiente; usa 3000 quando PORT nao estiver definida.
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API FarmaHosp disponível em http://localhost:${PORT}`);
});
