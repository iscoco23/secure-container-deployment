import test from "node:test";

import request from "supertest";

import { createApiApp } from "../../src/app.js";

const apiApp = createApiApp();

test("GET /api/v1/services returns sample public data", async () => {
  await request(apiApp).get("/api/v1/services").expect(200, {
    services: [
      { id: "svc_api", name: "api", visibility: "public" },
      { id: "svc_ops", name: "ops", visibility: "internal" },
    ],
  });
});

test("API port does not serve /health", async () => {
  await request(apiApp).get("/health").expect(404, { error: "Route not found." });
});

test("API port does not serve /ready", async () => {
  await request(apiApp).get("/ready").expect(404, { error: "Route not found." });
});

test("API port does not serve /version", async () => {
  await request(apiApp).get("/version").expect(404, { error: "Route not found." });
});
