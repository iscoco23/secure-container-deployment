// env vars, with defaults for local run
export const env = {
  port: Number(process.env.PORT || 8000),
  appName: process.env.APP_NAME || "secure-container-deployment",
  appVersion: process.env.APP_VERSION || "dev",
  appEnv: process.env.APP_ENV || "local",
};
