import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing");
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL.includes("localhost") ? false : { rejectUnauthorized: false },
  max: 3,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 20_000,
  keepAlive: true,
  keepAliveInitialDelayMillis: 10_000,
});

pool.on("error", (err) => {
  console.error("Unexpected DB pool error:", err.message);
});

const TRANSIENT_CODES = ["ECONNRESET", "08P01", "ETIMEDOUT"];

export async function query(text, params) {
  const isSelect = /^\s*select\b/i.test(text);
  let lastError;

  for (let attempt = 0; attempt <= 2; attempt += 1) {
    try {
      return await pool.query(text, params);
    } catch (err) {
      lastError = err;
      const retryable = isSelect && TRANSIENT_CODES.includes(err.code);
      if (!retryable || attempt === 2) throw err;
      await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
    }
  }

  throw lastError;
}
