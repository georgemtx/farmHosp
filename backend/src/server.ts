import app from "./app.js";
import { pool } from "./config/db.js";

const port = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT deve ser um número entre 1 e 65535.");
}

async function startServer(): Promise<void> {
  await pool.query("SELECT 1");
  console.log("Conexão com PostgreSQL estabelecida.");

  app.listen(port, () => {
    console.log(`API FarmaHosp disponível em http://localhost:${port}`);
  });
}

startServer().catch(async (error: unknown) => {
  console.error("Não foi possível iniciar a API ou conectar ao PostgreSQL.", error);
  await pool.end();
  process.exitCode = 1;
});