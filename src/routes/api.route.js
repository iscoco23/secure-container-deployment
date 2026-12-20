import { Router } from "express";

import { listServices } from "../controllers/api.controller.js";

// public API port
export default function apiRoutes() {
  const router = Router();

  router.get("/api/v1/services", listServices);

  return router;
}
