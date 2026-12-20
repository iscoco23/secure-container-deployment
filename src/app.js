import express from "express";

import apiRoutes from "./routes/api.route.js";
import opsRoutes from "./routes/ops.route.js";

function withNotFound(app) {
  app.all("*", (_req, res) => {
    res.status(404).json({ error: "Route not found." });
  });

  return app;
}

// customer-facing listener
export function createApiApp() {
  const app = express();

  app.use(apiRoutes());

  return withNotFound(app);
}

// ops listener, never proxied
export function createOpsApp(options = {}) {
  const app = express();

  app.use(opsRoutes(options));

  return withNotFound(app);
}
