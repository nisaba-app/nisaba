# Devcontainer

The devcontainer runs the **main compose stack**. It does not define its own
database, proxy, environment template or secrets. `devcontainer.json` uses
`docker-compose.yml` + `docker-compose.dev.yml`, and attaches the workspace to
a dedicated `dev` service in the dev overlay. That service is an idle workspace
container; the app still runs in `backend`, `frontend` and `nginx-waf`.

## Prerequisites

- Docker with Compose v2.
- VS Code with the **Dev Containers** extension.
- Infisical access (`infisical login`), or a root `.env` that already contains
  the secret values required by the stack.

## First open

1. Open the repository and choose **Dev Containers: Reopen in Container**.
2. `.devcontainer/initialize.sh` runs on the host. It creates root `.env` from
   `.env.example` if needed, refreshes a marked block of Infisical values in
   it, and validates the result with `docker compose config`.
3. Compose starts `database`, `backend`, `frontend`, `nginx-waf` and the idle
   `dev` workspace. The devcontainer attaches to `dev`.
4. Open <https://localhost:8443> and accept the self-signed certificate. HTTP
   on <http://localhost:8080> redirects to HTTPS.

The generated block in `.env` is local only and never committed. The `dev`
service uses the `devcontainer` Compose profile, so `make up` skips it while
Dev Containers targets it explicitly. Both use the same project, ports and
secrets, so run one at a time.

## Working in the container

The whole repository is bind-mounted, so edits hot-reload in the `backend` and
`frontend` services. The `dev` workspace reuses the backend development image,
so it has `git`, `bash`, `curl` and the workspace dependencies.

```bash
# Backend tests and typecheck
npm test --workspace @ft/backend
npm run typecheck --workspace @ft/backend

# Frontend tests and typecheck (dependencies are installed by postCreate)
npm test --workspace @ft/frontend
npm run typecheck --workspace @ft/frontend

# Apply migrations manually
npm run migrate --workspace @ft/backend
```

`postCreateCommand` runs `npm ci` once, installing every workspace into the
`dev` service's masked volumes.

The devcontainer does not mount the Docker socket. Run stack-level commands
(logs, restart, `exec` into another service) from the host:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml logs -f
docker compose -f docker-compose.yml -f docker-compose.dev.yml restart backend
```

## Resetting

Use the normal main-stack commands from the host:

```bash
make clean    # stop the dev stack and remove its volumes
make fclean   # deep clean dev and prod
```

A Postgres major-version change also requires removing the old
`ft_transcendence_database_data` volume before reopening.
