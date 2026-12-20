import { Router } from "express";

import { getHealth, getReady, getVersion } from "../controllers/system.controller.js";

export default function systemRoutes({ pingDb } = {}) {
  const router = Router();

  // health / ready / version
  router.get("/health", getHealth);
  router.get("/ready", (req, res) => getReady(req, res, pingDb));
  router.get("/version", getVersion);

  return router;
}
