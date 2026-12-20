import { readFileSync } from "node:fs";

function readDbPassword() {
  if (process.env.DB_PASSWORD_FILE) {
    return readFileSync(process.env.DB_PASSWORD_FILE, "utf8").trim();
  }

  return process.env.DB_PASSWORD || "app";
}

// env vars, with defaults for local run
export const env = {
  port: Number(process.env.PORT || 8000),
  internalPort: Number(process.env.INTERNAL_PORT || 8001),
  appName: process.env.APP_NAME || "secure-container-deployment",
  appVersion: process.env.APP_VERSION || "dev",
  appEnv: process.env.APP_ENV || "local",
  dbHost: process.env.DB_HOST || "127.0.0.1",
  dbPort: Number(process.env.DB_PORT || 5432),
  dbUser: process.env.DB_USER || "app",
  dbPassword: readDbPassword(),
  dbName: process.env.DB_NAME || "appdb",
};
