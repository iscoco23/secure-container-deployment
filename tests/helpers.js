// fake Express req/res for unit tests
export function createMockRequest() {
  return {};
}

export function createMockResponse() {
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

// fake Postgres ping results for /ready tests
export async function pingOk() {}

export async function pingDown() {
  throw new Error("db down");
}
