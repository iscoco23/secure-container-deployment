import assert from "node:assert/strict";
import test from "node:test";

import { loadEnv } from "../../src/config/env.js";

test("loadEnv throws when a required env var is missing", () => {
  const original = process.env.APP_NAME;
  delete process.env.APP_NAME;

  try {
    assert.throws(() => loadEnv(), /Missing required env: APP_NAME/);
  } finally {
    process.env.APP_NAME = original;
  }
});

test("loadEnv throws when no database password is set", () => {
  const originalFile = process.env.DB_PASSWORD_FILE;
  const originalPassword = process.env.DB_PASSWORD;
  delete process.env.DB_PASSWORD_FILE;
  delete process.env.DB_PASSWORD;

  try {
    assert.throws(() => loadEnv(), /Missing required env: DB_PASSWORD/);
  } finally {
    if (originalFile === undefined) {
      delete process.env.DB_PASSWORD_FILE;
    } else {
      process.env.DB_PASSWORD_FILE = originalFile;
    }

    process.env.DB_PASSWORD = originalPassword;
  }
});
