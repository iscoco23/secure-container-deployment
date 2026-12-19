import express from "express";

import systemRoutes from "./routes/system.route.js";

export function createApp() {
  const app = express();

  app.use(systemRoutes);
  app.all("*", (_req, res) => {
    res.status(404).json({ error: "Route not found." });
  });

  return app;
}
