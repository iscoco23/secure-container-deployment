import assert from "node:assert/strict";
import test from "node:test";

import { getHealth, getReady, getVersion } from "../../src/controllers/ops.controller.js";
import {
  createMockRequest,
  createMockResponse,
  pingDown,
  pingOk,
} from "../helpers.js";

test("getHealth returns ok", () => {
  const req = createMockRequest();
  const res = createMockResponse();

  getHealth(req, res);

  assert.deepEqual(res.body, { status: "ok" });
});

test("getReady returns ready when Postgres ping succeeds", async () => {
  const req = createMockRequest();
  const res = createMockResponse();

  await getReady(req, res, pingOk);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { status: "ready" });
});

test("getReady returns 503 when Postgres ping fails", async () => {
  const req = createMockRequest();
  const res = createMockResponse();

  await getReady(req, res, pingDown);

  assert.equal(res.statusCode, 503);
  assert.deepEqual(res.body, { status: "not_ready" });
});

test("getVersion returns release identity", () => {
  const req = createMockRequest();
  const res = createMockResponse();

  getVersion(req, res);

  assert.deepEqual(res.body, {
    name: "secure-container-deployment",
    version: "dev",
    env: "local",
  });
});
