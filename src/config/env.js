import { readFileSync } from "node:fs";

function required(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required env: ${name}`);
  }

  return value;
}

function requiredPort(name) {
  const value = Number(required(name));
  if (!Number.isInteger(value) || value < 1 || value > 65535) {
    throw new Error(`Invalid ${name}`);
  }

  return value;
}

function readDbPassword() {
  if (process.env.DB_PASSWORD_FILE) {
    const password = readFileSync(process.env.DB_PASSWORD_FILE, "utf8").trim();
    if (!password) {
      throw new Error("DB_PASSWORD_FILE is empty");
    }

    return password;
  }

  return required("DB_PASSWORD");
}

export function loadEnv() {
  return {
    port: requiredPort("PORT"),
    internalPort: requiredPort("INTERNAL_PORT"),
    appName: required("APP_NAME"),
    appVersion: required("APP_VERSION"),
    appEnv: required("APP_ENV"),
    dbHost: required("DB_HOST"),
    dbPort: requiredPort("DB_PORT"),
    dbUser: required("DB_USER"),
    dbPassword: readDbPassword(),
    dbName: required("DB_NAME"),
  };
}

// required config must be present; do not invent defaults
export const env = loadEnv();
