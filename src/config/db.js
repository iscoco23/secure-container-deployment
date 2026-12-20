import pg from "pg";

import { env } from "./env.js";

let pool;

function getPool() {
  if (!pool) {
    pool = new pg.Pool({
      host: env.dbHost,
      port: env.dbPort,
      user: env.dbUser,
      password: env.dbPassword,
      database: env.dbName,
      connectionTimeoutMillis: 2000,
    });

    // idle client errors must not crash the process
    pool.on("error", (err) => {
      console.error(`postgres pool error: ${err.message}`);
    });
  }

  return pool;
}

// used by /ready
export async function pingDb() {
  await getPool().query("SELECT 1");
}

export async function closeDb() {
  if (!pool) {
    return;
  }

  await pool.end();
  pool = undefined;
}
