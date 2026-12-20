import { createApp } from "./app.js";
import { closeDb } from "./config/db.js";
import { env } from "./config/env.js";

const server = createApp().listen(env.port, "0.0.0.0", () => {
  console.log(`listening on ${env.port}`);
});

async function shutdown() {
  server.close(async () => {
    await closeDb();
    process.exit(0);
  });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
