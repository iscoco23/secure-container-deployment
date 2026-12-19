import { Router } from "express";

import { getHealth, getReady, getVersion } from "../controllers/system.controller.js";

const systemRoutes = Router();

// health / ready / version
systemRoutes.get("/health", getHealth);
systemRoutes.get("/ready", getReady);
systemRoutes.get("/version", getVersion);

export default systemRoutes;
