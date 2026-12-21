import { createApiApp, createOpsApp } from "./app.js";
import { closeDb } from "./config/db.js";
import { env } from "./config/env.js";

const apiServer = createApiApp().listen(env.port, "0.0.0.0", () => {
  console.log(`api listening on ${env.port}`);
});

// ops stays on localhost so other containers cannot reach 8001
const opsServer = createOpsApp().listen(env.internalPort, "127.0.0.1", () => {
  console.log(`ops listening on ${env.internalPort}`);
});

function closeServer(server) {
  return new Promise((resolve, reject) => {
    server.close((err) => {
      if (err) {
        reject(err);
        return;
      }

      resolve();
    });
  });
}

// stop accepting new requests, then close the Postgres pool
async function shutdown() {
  await Promise.all([closeServer(apiServer), closeServer(opsServer)]);
  await closeDb();
  process.exit(0);
}

// SIGTERM: Docker/Kubernetes asks the process to stop, e.g. docker compose stop
process.on("SIGTERM", shutdown);
// SIGINT: Ctrl+C in a terminal
process.on("SIGINT", shutdown);
