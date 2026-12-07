import { readFile } from "node:fs/promises";
import { pool } from "../config/db.js";

try {
  // Le a migracao ao lado deste script para manter um unico arquivo de schema.
  const migration = await readFile(new URL("./auth.sql", import.meta.url), "utf8");
  // O SQL cria as tabelas e indices de forma idempotente.
  await pool.query(migration);
  console.log("Migração de autenticação aplicada.");
} catch (error) {
  // A falha fica visivel e o codigo de saida sinaliza que a migracao nao concluiu.
  console.error(
    "Não foi possível aplicar a migração de autenticação:",
    error instanceof Error ? error.message : "erro desconhecido",
  );
  process.exitCode = 1;
} finally {
  // Este processo e de uso unico; fecha o pool para terminar sem conexoes abertas.
  await pool.end();
}
