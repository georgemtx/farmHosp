import "dotenv/config";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL não definida. Configure o arquivo .env do backend.");
}

export const pool = new Pool({ connectionString });
