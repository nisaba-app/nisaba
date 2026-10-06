# Developer Documentation (`DEV_DOCS.md`)

## Table of Contents

- [Overview](#overview)
- [Architecture & Container Targets](#architecture--container-targets)
- [Environment Variables & Secrets](#environment-variables--secrets)
- [Prerequisites](#prerequisites)
- [Running Locally](#running-locally)
- [Makefile Command Reference](#makefile-command-reference)
- [Networking & Security](#networking--security)
- [Maintaining This Document](#maintaining-this-document)

---

## Overview

`ft_transcendence` is a full-stack, containerized platform: a Next.js frontend consuming an Express + Drizzle ORM API backed by PostgreSQL. The stack runs directly with Docker Compose; development uses a bind-mounted overlay for hot-reload.

The project is orchestrated through a central [`Makefile`](./Makefile) that drives Docker Compose and cleanup tasks:

| Piece               | File                                                 | Purpose                                                                                                                                  |
| :------------------ | :--------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------- |
| Compose base        | [`docker-compose.yml`](./docker-compose.yml)         | `frontend`, `backend`, `db`, `seeder` services, networks, volumes, secrets.                                                              |
| Compose dev overlay | [`docker-compose.dev.yml`](./docker-compose.dev.yml) | Bind mounts for hot-reload and host UID/GID remapping.                                                                                   |
| Make targets        | [`Makefile`](./Makefile)                             | Direct targets (`up`/`down`/`shell`/`logs`/`clean`/`fclean`/`help`). Env: `dev` (default) or `prod`. Services passed as positional args. |
| Env template        | [`.env.example`](./.env.example)                     | Copy to `.env`; see [Environment Variables & Secrets](#environment-variables--secrets).                                                  |

### Repository layout

```
.
├── Makefile                # All orchestration (Docker Compose + cleanup)
├── docker-compose.yml      # Base compose definition (prod target)
├── docker-compose.dev.yml  # Dev overlay (development target + bind mounts)
├── .env.example            # Env template (copy to .env)
├── secrets/                # Docker secrets (gitignored, .gitkeep kept)
│   ├── postgres_password.sec
│   └── admin_password.sec   # Admin seed secret (bootstrapped by first-time setup)
├── backend/                # Express + Drizzle ORM + TypeScript API (port 3001, 3002)
│   ├── scripts/             # Admin/user seeding scripts (`seed-users.ts`, `seed-admin.ts`)
│   └── Dockerfile          # base / development / prod build targets
├── frontend/               # Next.js app (port 3000)
│   └── Dockerfile          # base / development / prod build targets
├── seeder/                 # Data seeder (profile: seed)
│   └── Dockerfile
└── infra/nginx/            # Reserved for a future reverse proxy (empty scaffolding)
```

---

## Architecture & Container Targets

### Services

| Service        | Base image                | Container name                              | Host port      | Description                             |
| :------------- | :------------------------ | :------------------------------------------ | :------------- | :-------------------------------------- |
| **`frontend`** | `node:26-alpine`          | [`frontend`](./frontend/Dockerfile)         | `3000`         | Next.js application server.             |
| **`backend`**  | `node:26-alpine`          | [`backend`](./backend/Dockerfile)           | `3001`, `3002` | Express / Drizzle ORM / TypeScript API. |
| **`db`**       | `postgres:18-alpine`      | [`postgresql_db`](./docker-compose.yml#L84) | `5432`         | PostgreSQL with healthchecks.           |
| **`seeder`**   | (see `seeder/Dockerfile`) | `seeder`                                    | —              | Optional data seeder (`profile: seed`). |

### Multi-stage build targets

Both frontend and backend Dockerfiles use a `node:26-alpine` base and define three named targets. The compose files select the target via `build.target`:

| Target        | Image stage                                           | Entrypoint                                            | Selected by              |
| :------------ | :---------------------------------------------------- | :---------------------------------------------------- | :----------------------- |
| `base`        | Installs dependencies as the unprivileged `node` user | — (not run directly)                                  | —                        |
| `development` | `base` + `NODE_ENV=development`                       | `npm run dev` (with hot-reload)                       | `docker-compose.dev.yml` |
| `prod`        | `base` + `NODE_ENV=production`                        | `npm run start` (frontend runs `npm run build` first) | `docker-compose.yml`     |

The `UID`/`GID` build args remap the container's `node` user to the host user so files created inside containers are owned correctly on shared mounts (see [Host UID/GID remapping](#host-uidgid-remapping)).

### Compose files and their roles

- **`docker-compose.yml`** — base definition shared by dev and prod. It sets container names, ports, networks, volume masking, healthchecks, the DB secret, and the `seeder` profile.
- **`docker-compose.dev.yml`** — overlay used with the base file (`docker compose -f docker-compose.yml -f docker-compose.dev.yml`). Switches targets to `development`, bind-mounts source for hot-reload.

---

## Environment Variables & Secrets

### `.env`

The stack is configured via a root `.env` file. The `Makefile` creates it from [`.env.example`](./.env.example) if it is missing (`make up` triggers `.env` creation). `.env` is **gitignored** — never commit it.

Required variables (read by `docker-compose.yml` with `:?` fail-fast expansion):

| Variable             | Example                  | Description                                                           |
| :------------------- | :----------------------- | :-------------------------------------------------------------------- |
| `POSTGRES_DB`        | `db_test`                | PostgreSQL database name; used by the `db` container.                 |
| `POSTGRES_USER`      | `db_user`                | PostgreSQL superuser; used by the `db` container and its healthcheck. |
| `DATABASE_HOST`      | `postgresql_db`          | Database container host name.                                        |
| `BETTER_AUTH_SECRET` | `better_secret`          | Auth secret for the backend.                                          |
| `BETTER_AUTH_URL`    | `http://localhost:3001`  | Auth base URL for the backend.                                        |
| `FRONTEND_URL`       | `http://localhost:3000`  | CORS and auth trusted origin for the frontend.                        |
| `GMAIL_ADDRESS`      | `user@example.com`       | Gmail address for notifications.                                      |
| `GMAIL_APP_PASSWORD` | `app_password`           | Gmail app password for notifications.                                 |
| `SEED_API_KEY_FILE`  | `/run/secrets/seed_api_key` | Docker secret file path for seed API key.                               |
| `BACKEND_URL`        | `http://backend:3001`    | URL used by the seeder to reach the backend.                          |

Optional / driver settings:

| Variable          | Example         | Description                                         |
| :---------------- | :-------------- | :-------------------------------------------------- |
| `DB_DRIVER`       | (empty)         | Database driver (`pglite` or unset for PostgreSQL). |
| `PGLITE_DATA_DIR` | `./.pglite`     | Data directory when using `pglite`.                 |

Seeder-specific variables (defaults shown):

| Variable            | Default     | Description               |
| :------------------ | :---------- | :------------------------ |
| `CHUNK_SIZE`        | `500`       | Seeder chunk size.        |
| `MAX_RESULTS`       | (empty)     | Max results per seed run. |
| `MIRROR`            | `gutenberg` | Data mirror.              |
| `INCLUDE_LICENSED`  | `false`     | Include licensed content. |
| `CONTINUE_ON_ERROR` | `false`     | Continue on seed errors.  |

Admin seed variables (used by `seed-admin` script at startup):

| Variable              | Example                       | Description                                 |
| :-------------------- | :---------------------------- | :------------------------------------------ |
| `ADMIN_EMAIL`         | `admin@test.local`            | Admin account email.                        |
| `ADMIN_NAME`          | `testadmin`                   | Admin username.                             |
| `ADMIN_FULLNAME`      | `Test Admin`                  | Admin display name.                         |
| `ADMIN_ROLE`          | `admin`                       | Admin role (`admin`).                       |
| `ADMIN_PASSWORD_FILE` | `/run/secrets/admin_password` | Docker secret file path for admin password. |

### Secrets

- **File**: `secrets/postgres_password.sec` (bootstrapped with placeholder `password`; must be updated for production). The `.gitkeep` placeholder is committed to preserve the directory structure.
- **Usage**: mounted by the `db` container at `/run/secrets/postgres_password` via `POSTGRES_PASSWORD_FILE`. The backend reads the same file to build its DB connection; no `DATABASE_URL` env var is used.
- **Admin secret**: `secrets/admin_password.sec` mounted at `/run/secrets/admin_password` via `ADMIN_PASSWORD_FILE`. The backend runs `seedAdmin()` on startup using these values.
- **Seeder secret**: `secrets/seed_api_key.sec` mounted at `/run/secrets/seed_api_key` via `SEED_API_KEY_FILE`. The backend import middleware and seeder read this file.

### First-time setup

```bash
cp .env.example .env

# 1. Pick a strong password and write it to the secret file (no trailing newline issues):
printf 'changeme' > secrets/postgres_password.sec
printf 'changeme' > secrets/admin_password.sec
printf 'changeme' > secrets/seed_api_key.sec

```

Change the placeholder `password` in both places. If a `secrets/` dir is missing, `mkdir -p secrets`.

---

## Prerequisites

| Tool                            | Required for      | Notes                                     |
| :------------------------------ | :---------------- | :---------------------------------------- |
| **GNU Make** + **Bash**         | All               | All commands go through `make`.           |
| **Docker Engine** + **Compose** | Container targets | Required for `make up` / `make down` etc. |

---

## Running Locally

The canonical flow runs everything directly on the host:

```bash
make up              # builds + runs the development stack in foreground (default: dev)
make up prod         # builds + runs the production stack in detached mode
```

Source is bind-mounted from the host (hot-reload), `.env`/`secrets` live on the host. Access ports at:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:3001`
- Database: `localhost:5432`

---

## Makefile Command Reference

All commands go through `make`. The environment defaults to `dev`; add `prod` to switch to the production compose file (`docker-compose.yml` only). Service names are passed as positional arguments (e.g., `make logs backend`).

### Stack control

| Command               | Description                                                                     |
| :-------------------- | :------------------------------------------------------------------------------ |
| `make up`             | Build and start the dev stack (foreground). Auto-creates `.env`.                |
| `make up prod`        | Build and start the prod stack (detached).                                      |
| `make up <service>`   | Start only the specified service(s) (e.g. `make up backend`, `make up seeder`). `seeder` delegates to `make seed`. |
| `make seed [prod]`    | Build, run, and delete the one-shot `seeder` (container + image).                            |
| `make down`           | Stop the stack (dev by default). Keep volumes.                                  |
| `make down prod`      | Stop the prod stack.                                                            |
| `make down <service>` | Stop specific service(s).                                                       |
| `make restart`        | Restart the stack (dev by default).                                            |
| `make restart <service>` | Restart specific service(s).                                                |
| `make rebuild`        | Rebuild and recreate the stack (dev by default).                              |
| `make rebuild <service>` | Rebuild and recreate specific service(s).                                  |

### Shell & logs

| Command                     | Description                                                      |
| :-------------------------- | :--------------------------------------------------------------- |
| `make shell`                | Open a shell in `backend` (default).                             |
| `make shell <service>`      | Open a shell in the specified container (e.g. `shell frontend`). |
| `make shell <service> prod` | Shell into a prod service.                                       |
| `make logs`                 | Tail logs for all services.                                      |
| `make logs <service>`       | Tail logs for a specific service (e.g. `logs backend`).          |
| `make logs <service> prod`  | Tail prod logs.                                                  |

### Seeder

The `seeder` is a one-shot job on the `seed` profile. `make seed` is its single entry point: it builds the image, runs the container attached so the exit code is observed, then deletes **both the container and the image**. Nothing survives the run — the next `seed` rebuilds from scratch.

```bash
make seed                  # Build, run, then delete container + image
make seed prod             # Same against the prod compose file
make up seeder             # Alias — delegates to `make seed`
make seeder up             # Also works
make logs seeder           # Tail seeder (only while it is running)
```

Cleanup runs whether the seeder succeeds or fails, and `make seed` exits with the seeder's own exit code. A stale container or image from an interrupted run is absorbed by the next `seed`, since `up` reuses it and the cleanup step removes it afterwards.

### Cleanup

| Command       | Description                                                                                                                                                    |
| :------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `make clean`  | Stop the dev stack (`-v`) and remove local dev artifacts (`frontend/.next`, `node_modules`, `next-env.d.ts`, etc.).                                            |
| `make fclean` | Full purge: teardown dev and prod stacks (`--rmi all --remove-orphans`), remove host artifacts, and drop named volumes. No `docker system prune` is performed. |

---

## Networking & Security

- **Network segmentation**: two bridge networks.
  - `frontend_network` — `frontend` ↔ `backend`.
  - `backend_network` — `backend` ↔ `db`.
  - The `db` container is **not** reachable from `frontend`.
- **Dependency ordering & healthchecks**: `backend` waits for `db` (`pg_isready`, `service_healthy`); `frontend` waits for `backend` (`wget` on `/ping`).
- **CORS / Auth origin**: configured via `FRONTEND_URL` (`http://localhost:3000` by default). The backend uses this for `cors` origin and `better-auth` `trustedOrigins`. Update `.env` and backend code (`app.ts`, `auth.ts`) together.
- **Secrets**: the DB password is injected into `db` via a Docker secret file (`/run/secrets/postgres_password`), not a plain env var. The backend reads the same secret file (`POSTGRES_PASSWORD_FILE`) to construct its DB URL; no `DATABASE_URL` env var is used.
- **Volume masking**: named volumes (`frontend_node_modules`, `backend_node_modules`) are mounted over `node_modules` to prevent host-installed packages (compiled against different glibc/node versions) from leaking into Alpine containers, and to avoid root-owned files blocking host deletes.

---

## Maintaining This Document

Keep this file in sync with the code it describes. Each section has a single source of truth:

| Section                                               | Source of truth                                                                                          | Update when                                                        |
| :---------------------------------------------------- | :------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------- |
| [Overview](#overview) / repo layout                   | Directory structure, root files                                                                          | Adding/removing a top-level dir or compose file.                   |
| [Services table](#architecture--container-targets)    | [`docker-compose.yml`](./docker-compose.yml)                                                             | Adding a service, changing ports, container names, or base images. |
| [Build targets](#multi-stage-build-targets)           | [`frontend/Dockerfile`](./frontend/Dockerfile), [`backend/Dockerfile`](./backend/Dockerfile)             | Changing stages, base images, `NODE_ENV`, or entrypoints.          |
| [Env vars & secrets](#environment-variables--secrets) | [`.env.example`](./.env.example), [`docker-compose.yml`](./docker-compose.yml) `environment:`/`secrets:` | Adding/renaming env vars, secret files, or their wiring.           |
| [Make targets](#makefile-command-reference)           | [`Makefile`](./Makefile) `up`/`down`/`shell`/`logs`/`clean`/`fclean`/`restart`/`rebuild`/`help` text                         | Adding/renaming a target or verb.                                  |
| [Networking & security](#networking--security)        | [`docker-compose.yml`](./docker-compose.yml) networks/secrets/healthchecks                               | Changing topology, secrets handling, or healthchecks.              |

### Edit checklist

1. Make the code change first, then update the matching table row(s) above in the same commit.
2. Keep `.env.example` and the [env vars table](#environment-variables--secrets) identical — `.env.example` is the canonical list.
3. Keep the [build-target table](#multi-stage-build-targets) and both Dockerfiles identical (stage names, base image tags).
4. Re-read this file's ToC links after structural edits (anchor names must stay in sync).
