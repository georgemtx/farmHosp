import express from "express";
import { pool } from "./config/db.js";

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

app.get("/api/medicamentos/", async (req, res) => {
  try {
    const resultado = await pool.query("SELECT * FROM medicamentos");

    res.json(resultado.rows);
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao buscar medicamentos.",
    });
  }
});

app.post("/api/medicamentos/", async (req, res) => {
  const { nome, lote, validade, preco, estoque } = req.body;

  if (!nome || !lote || validade == null || preco == null || estoque == null) {
    return res.status(400).json({
      erro: "campos obrigatórios: nome, lote, validade, preço e estoque",
    });
  }

  try {
    const resultado = await pool.query(
      `INSERT INTO medicamentos (nome, lote, validade, preco, estoque) VALUES ($1,$2, $3, $4, $5)`,
      [nome, lote, validade, preco, estoque],
    );

    res.status(201).json(resultado.rows[0]);
  } catch (erro) {
    res.status(400).json({
      erro: "Erro ao cadastrar medicamento.",
    });
  }
});

app.get("/api/dispensacoes", async (req, res) => {
  try {
    const resultado = await pool.query("SELECT * FROM dispensacoes");

    res.json(resultado.rows[0]);
  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao buscar dispensações",
    });
  }
});

app.post("/api/dispensacoes", async (req, res) => {
  const { leito, valor_total } = req.body;

  if (
    typeof leito !== "string" ||
    !leito.trim() ||
    typeof valor_total !== "number" ||
    valor_total < 0
  ) {
    return res.status(400).json({
      erro: "campos obrigatórios: leito e valor total",
    });
  }

  try {
    const resultado = await pool.query(
      "INSERT INTO dispensacoes (leito, valor_total) VALUES ($1, $2)",
      [leito, valor_total],
    );

    return res.status(201).json(resultado);
  } catch (erro) {
    res.status(400).json({
      erro: "Erro ao realizar a dispensação",
    });
  }
});

app.listen(PORT, () => {
  console.log(`API FarmaHosp disponível em http://localhost:${PORT}`);
});
