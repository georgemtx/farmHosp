import { pool } from "../config/db.js";

export async function listarMedicamentos() {
  const resultado = await pool.query(
    "SELECT * FROM medicamentos ORDER BY nome",
  );

  return resultado.rows;
}

export async function cadastrarMedicamento(dados: {
  nome: string;
  lote: string;
  validade: string;
  preco: number;
  estoque: number;
}) {
  const resultado = await pool.query(
    `INSERT INTO medicamentos
      (nome, lote, validade, preco, estoque)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [dados.nome, dados.lote, dados.validade, dados.preco, dados.estoque],
  );

  return resultado.rows[0];
}
