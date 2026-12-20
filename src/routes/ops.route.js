import { Router } from "express";

import { getHealth, getReady, getVersion } from "../controllers/ops.controller.js";

// ops port: health, readiness, release identity
export default function opsRoutes({ pingDb } = {}) {
  const router = Router();

  router.get("/health", getHealth);
  router.get("/ready", (req, res) => getReady(req, res, pingDb));
  router.get("/version", getVersion);

  return router;
}
