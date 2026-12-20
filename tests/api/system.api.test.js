import test from "node:test";

import request from "supertest";

import { createApp } from "../../src/app.js";

// pass the Express app in; supertest handles the temporary port
const app = createApp({
  pingDb: async () => {},
});

const downApp = createApp({
  pingDb: async () => {
    throw new Error("db down");
  },
});

// GET /health
test("GET /health returns ok", async () => {
  await request(app).get("/health").expect(200, { status: "ok" });
});

// GET /ready
test("GET /ready returns ready", async () => {
  await request(app).get("/ready").expect(200, { status: "ready" });
});

test("GET /ready returns 503 when Postgres is down", async () => {
  await request(downApp).get("/ready").expect(503, { status: "not_ready" });
});

// GET /version
test("GET /version returns release identity", async () => {
  await request(app).get("/version").expect(200, {
    name: "secure-container-deployment",
    version: "dev",
    env: "local",
  });
});
