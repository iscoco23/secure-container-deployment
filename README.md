# secure-container-deployment

A containerized Node.js application demonstrating secure deployment practices using Docker, Docker Compose, Nginx Reverse Proxy, and PostgreSQL. GitHub Actions runs the test suite on push and pull request. A separate container scan builds the Compose images, scans each image with Trivy, and uploads HIGH and CRITICAL findings to the Security tab. Future enhancements include secure AWS image publishing.

The public entry is an Nginx reverse proxy. Customer traffic can reach only `/api/v1/*`. Ops routes stay on an unpublished internal port.

## Architecture

```text
You / client
  -> proxy :80 / :443
    -> nodejs-app :8000     public API
         |
         +-> nodejs-app :8001   ops only, localhost inside the container
         +-> postgres :5432     backend network only
```

| Service | Role | Published? |
|---|---|---|
| `proxy` | Nginx reverse proxy, TLS, path allowlist | yes, `80` and `443` |
| `nodejs-app` | Express API + ops listeners | no |
| `postgresdb` | Postgres 16 | no |

| Port | Surface | Routes |
|---|---|---|
| `8000` | public API | `GET /api/v1/services` |
| `8001` | ops | `GET /health`, `GET /ready`, `GET /version` |

`/health` means the process is up.  
`/ready` means Postgres answered `SELECT 1`.  
`/version` returns app name, version, and environment.

## Requirements

- Docker Desktop
- Node.js 20+, only if you want to run tests on the host
- Trivy, only if you want to scan images on this machine

## First-time setup

Create local files that must not be committed:

```bash
cp .env.example .env                                           # copy non-secret app settings
cp secrets/db_password.example secrets/db_password             # copy the secret template
```

Edit `secrets/db_password` and put a real local password in that file. Do not put the password in `.env` or `compose.yaml`.

Create a local self-signed TLS certificate for Nginx:

```bash
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout proxy/certs/tls.key \
  -out proxy/certs/tls.crt \
  -subj "/CN=localhost"
# -x509: self-signed cert
# -nodes: do not encrypt the private key
# -days 365: valid for 365 days
# -newkey rsa:2048: create a new 2048-bit RSA key
# -keyout / -out: key and cert output paths
# -subj: certificate subject, here localhost
```

## Start

```bash
docker compose up --build -d   # --build: rebuild images; -d: run in background
docker compose ps              # show this project's containers
```

`--build` rebuilds the Node, Nginx, and Postgres images. Use it after changing a `Dockerfile`, `src/`, or `package.json`.

Port or Compose-only changes do not need an image rebuild:

```bash
docker compose up -d           # -d: background; reuse existing images
```

If you change the database password after Postgres has already initialized, recreate the volume:

```bash
docker compose down -v                 # -v: delete named volumes, including Postgres data
docker compose up --build -d           # --build: rebuild; -d: background
```

## Check the running stack

Public API, from the host:

```bash
curl http://127.0.0.1/api/v1/services
curl -k https://127.0.0.1/api/v1/services            # -k: allow the local self-signed cert
```

These public paths should return `404`:

```bash
curl -i http://127.0.0.1/health                      # -i: include response headers
curl -i http://127.0.0.1/ready
curl -i http://127.0.0.1/version
```

Ops routes are not published. Check them inside the Node container:

```bash
docker compose exec nodejs-app wget -qO- http://127.0.0.1:8001/health    # -q: quiet; -O-: print body
docker compose exec nodejs-app wget -qO- http://127.0.0.1:8001/ready
docker compose exec nodejs-app wget -qO- http://127.0.0.1:8001/version
```

Useful status commands:

```bash
docker compose ps                      # containers in this project
docker compose ls                      # running Compose projects
docker compose logs -f nodejs-app      # -f: follow new log lines
```

## Tests

```bash
npm install   # install dependencies
npm test      # run tests in tests/
```

`npm test` runs Node’s built-in test runner over `tests/`.

- `tests/unit/` checks controller functions with fake `req` / `res`
- `tests/api/` checks HTTP routes with Supertest
- `/ready` tests use a fake `pingDb`, so they do not need Postgres

GitHub Actions runs the same `npm test` command on push to `main` or `ci/image-scan`, and on pull requests.

## Container scan

Image scanning is an ops check. `.github/workflows/container-scan.yml` records HIGH and CRITICAL findings and leaves the workflow green when findings exist. Pull requests run tests only.

The scan runs on push to `main` or `ci/image-scan`, every Monday at 03:00 UTC, and when started manually. The scheduled run starts after this workflow is on the default branch.

The job:

1. Copies `.env.example` to `.env` so Compose can resolve required values
2. Builds the Compose images with `docker compose build --pull`
3. Scans every image listed by `docker compose config --images`
4. Uploads SARIF results to the Security tab

Trivy reports fixed HIGH and CRITICAL findings only. `.trivyignore` ignores `CVE-2025-68121` in the Postgres `gosu` binary. That CRITICAL finding is not reachable here, and `apk upgrade` cannot replace the Go binary. Other HIGH `gosu` findings stay visible.

SARIF files are created on the runner and uploaded. They are gitignored and are not kept as workflow artifacts.

Sign in with write access to view the results:

- Open the **Container scan** workflow, then the **Scan Compose images** step, for the per-image finding count
- Open **Security and quality** → **Code scanning** for the uploaded alerts
- The alerts page starts on the default branch `main`. Filter by `ci/image-scan` to see this branch

Local scan, after the first-time setup files exist:

```bash
docker compose build --pull
docker compose config --images
trivy image \
  --severity HIGH,CRITICAL \
  --ignore-unfixed \
  --ignorefile .trivyignore \
  nginx-proxy:local
```

Repeat the `trivy image` command for `nodejs-app:1.0.0` and `postgres-app:local`. Use the image names printed by `docker compose config --images` if `APP_VERSION` is not `1.0.0`.

## Stop

```bash
docker compose down            # remove containers and networks; keep Postgres volume
```

`docker compose down` removes containers and networks. It keeps the Postgres volume.

To also delete database data:

```bash
docker compose down -v         # -v: also delete named volumes
```

## Project layout

```text
src/                   Node app
  routes/api.route.js
  routes/ops.route.js
  controllers/
  config/db.js         shared Postgres pool
proxy/Dockerfile       Nginx image with Alpine package upgrades
proxy/nginx.conf       public allowlist
postgres/Dockerfile    Postgres image with Alpine package upgrades
compose.yaml           proxy, app, Postgres, networks, secrets
Dockerfile             multi-stage Node image, non-root user
.trivyignore           ignored unreachable gosu CRITICAL finding
tests/                 unit and API tests
.github/workflows/     app CI (`ci.yml`) and container scan (`container-scan.yml`)
```

## Security notes

- The Node image runs as user `node`.
- The Node runtime image removes unused `npm`, `npx`, and Corepack.
- Node, Nginx, and Postgres images run `apk upgrade --no-cache` so Alpine security packages can move ahead of the official image rebuild.
- The container scan records HIGH and CRITICAL findings in the Security tab. See [Container scan](#container-scan).
- `.trivyignore` ignores `CVE-2025-68121` in the Postgres `gosu` binary. `apk` cannot patch that Go binary.
- The DB password is a Docker secret mounted at `/run/secrets/db_password`.
- The app refuses to start if a required env var or the DB password is missing.
- Compose fails if required values such as `APP_NAME` or `DB_USER` are missing from `.env`.
- Postgres is only on the `backend` network, and that network is `internal: true`.
- Nginx forwards only `/api/v1/` to the public Node port.
- Ops listens on `127.0.0.1:8001` inside the Node container, so other containers cannot reach it.
- Do not commit `.env`, `secrets/db_password`, `proxy/certs/tls.crt`, or `proxy/certs/tls.key`.
