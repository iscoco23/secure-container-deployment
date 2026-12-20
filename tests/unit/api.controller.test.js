import assert from "node:assert/strict";
import test from "node:test";

import { listServices } from "../../src/controllers/api.controller.js";
import { createMockRequest, createMockResponse } from "../helpers.js";

test("listServices returns sample public data", () => {
  const req = createMockRequest();
  const res = createMockResponse();

  listServices(req, res);

  assert.deepEqual(res.body, {
    services: [
      { id: "svc_api", name: "api", visibility: "public" },
      { id: "svc_ops", name: "ops", visibility: "internal" },
    ],
  });
});
