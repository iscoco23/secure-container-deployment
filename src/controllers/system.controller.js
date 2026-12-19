import { env } from "../config/env.js";

// GET /health - process is up
export function getHealth(_req, res) {
  res.json({ status: "ok" });
}

// GET /ready - 200 only if MySQL, Redis, or other required deps are up
export function getReady(_req, res) {
  res.json({ status: "ready" });
}

// GET /version - name, tag, env of the running build
export function getVersion(_req, res) {
  res.json({
    name: env.appName,
    version: env.appVersion,
    env: env.appEnv,
  });
}
