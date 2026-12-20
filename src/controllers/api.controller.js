// GET /api/v1/services - sample public data
export function listServices(_req, res) {
  res.json({
    services: [
      { id: "svc_api", name: "api", visibility: "public" },
      { id: "svc_ops", name: "ops", visibility: "internal" },
    ],
  });
}
