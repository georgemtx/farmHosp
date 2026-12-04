import express from "express";
import { pool } from "./config/db.js";

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

app.get("/api/medicamentos/", async (req, res) => {
  const resultado = await pool.query("SELECT * FROM medicamentos");

  res.json(resultado.rows);
});

app.post("/api/medicamentos/", async (req, res) => {
  const { nome, lote, validade, preco, estoque } = req.body;

  if (!nome || !lote || validade == null || preco == null || estoque == null) {
    return res.status(400).json({
      erro: "campos obrigatórios: nome, lote, validade, preço e estoque",
    });
  }

  const resultado = await pool.query(
    `INSERT INTO medicamentos (nome, lote, validade, preco, estoque) VALUES ($1,$2, $3, $4, $5)`,
    [nome, lote, validade, preco, estoque],
  );

  res.status(201).json(resultado.rows[0]);
});

app.get("/api/dispensacoes", async (req, res) => {
  const resultado = await pool.query("SELECT * FROM dispensacoes");

  res.json(resultado);
});

app.post("/api/dispensacoes", async (req, res) => {
  const { leito, valor_total } = req.body;

  if (!leito || valor_total == null || valor_total < 0) {
    return res.status(400).json({
      erro: "campos obrigatórios: leito e valor total",
    });
  }

  const resultado = await pool.query(
    "INSERT INTO dispensacoes (leito, valor_total) VALUES ($1, $2)",
    [leito, valor_total],
  );

  return res.status(201).json(resultado);
});

app.listen(PORT, () => {
  console.log(`API FarmaHosp disponível em http://localhost:${PORT}`);
});

//no leito precisa estar a prescrição
// Dipensação > leito > prescrição

//login (3 cadastros)

//logs e auditoria (quem entregou os medicamentos para qual leito?)

//adicionar medicamentos por prescrção com base no leito

// Apresentação

// Equipe
// metodologia
// como foi o desenvolvimento
// MVP

// Deploy do db: redis
