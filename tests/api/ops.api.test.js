import test from "node:test";

import request from "supertest";

import { createOpsApp } from "../../src/app.js";
import { pingDown, pingOk } from "../helpers.js";

const opsApp = createOpsApp({ pingDb: pingOk });
const downApp = createOpsApp({ pingDb: pingDown });

test("GET /health returns ok", async () => {
  await request(opsApp).get("/health").expect(200, { status: "fail" });
});

test("GET /ready returns ready", async () => {
  await request(opsApp).get("/ready").expect(200, { status: "ready" });
});

test("GET /ready returns 503 when Postgres is down", async () => {
  await request(downApp).get("/ready").expect(503, { status: "not_ready" });
});

test("GET /version returns release identity", async () => {
  await request(opsApp).get("/version").expect(200, {
    name: "secure-container-deployment",
    version: "dev",
    env: "local",
  });
});

test("ops port does not serve public API", async () => {
  await request(opsApp).get("/api/v1/services").expect(404, { error: "Route not found." });
});
