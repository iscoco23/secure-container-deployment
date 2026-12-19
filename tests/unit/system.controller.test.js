import assert from "node:assert/strict";
import test from "node:test";

import { getHealth, getReady, getVersion } from "../../src/controllers/system.controller.js";

// fake Express res, no HTTP server
function mockRes() {
  return {
    body: undefined,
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
test("getReady returns ready", () => {
  const res = mockRes();
  getReady({}, res);
  assert.deepEqual(res.body, { status: "ready" });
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
