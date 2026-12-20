import assert from "node:assert/strict";
import test from "node:test";

import { getHealth, getReady, getVersion } from "../../src/controllers/system.controller.js";

// fake Express res, no HTTP server
function mockRes() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

// GET /health
test("getHealth returns ok", () => {
  const res = mockRes();
  getHealth({}, res);
  assert.deepEqual(res.body, { status: "ok" });
});

// GET /ready
test("getReady returns ready when Postgres ping succeeds", async () => {
  const res = mockRes();
  await getReady({}, res, async () => {});
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { status: "ready" });
});

test("getReady returns 503 when Postgres ping fails", async () => {
  const res = mockRes();
  await getReady({}, res, async () => {
    throw new Error("db down");
  });
  assert.equal(res.statusCode, 503);
  assert.deepEqual(res.body, { status: "not_ready" });
});

// GET /version
test("getVersion returns release identity", () => {
  const res = mockRes();
  getVersion({}, res);
  assert.deepEqual(res.body, {
    name: "secure-container-deployment",
    version: "dev",
    env: "local",
  });
});
