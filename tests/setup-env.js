// tests must set required env explicitly; the app no longer invents defaults
process.env.PORT ??= "8000";
process.env.INTERNAL_PORT ??= "8001";
process.env.APP_NAME ??= "secure-container-deployment";
process.env.APP_VERSION ??= "dev";
process.env.APP_ENV ??= "local";
process.env.DB_HOST ??= "127.0.0.1";
process.env.DB_PORT ??= "5432";
process.env.DB_USER ??= "app";
process.env.DB_PASSWORD ??= "test-password";
process.env.DB_NAME ??= "appdb";
