import { pingDb } from "../config/db.js";
import { env } from "../config/env.js";

// GET /health - process is up
export function getHealth(_req, res) {
  res.json({ status: "ok" });
}

// GET /ready - 200 only if Postgres is up
export async function getReady(_req, res, ping = pingDb) {
  try {
    await ping();
    res.json({ status: "ready" });
  } catch {
    res.status(503).json({ status: "not_ready" });
  }
}

// GET /version - name, tag, env of the running build
export function getVersion(_req, res) {
  res.json({
    name: env.appName,
    version: env.appVersion,
    env: env.appEnv,
  });
}
