import cors from "cors";
import express from "express";
import medicamentosRouter from "./routers/medicamentos.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/medicamentos", medicamentosRouter);

export default app;