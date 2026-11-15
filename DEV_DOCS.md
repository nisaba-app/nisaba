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
| Compose base        | [`docker-compose.yml`](./docker-compose.yml)         | `frontend`, `backend`, `db`, `seeder` services, networks, volumes, secrets. Both node services build from the **repo root**.              |
| Compose dev overlay | [`docker-compose.dev.yml`](./docker-compose.dev.yml) | Bind mounts for hot-reload and node_modules volume masking.                                                                              |
| Make targets        | [`Makefile`](./Makefile)                             | Direct targets (`up`/`down`/`shell`/`logs`/`secrets`/`clean`/`fclean`/`help`). Env: `dev` (default) or `prod`. Services passed as positional args. |
| Env template        | [`.env.example`](./.env.example)                     | Copy to `.env`; see [Environment Variables & Secrets](#environment-variables--secrets).                                                  |
| npm config          | [`.npmrc`](./.npmrc)                                 | Pins peer-dependency resolution. See [npm workspaces](#npm-workspaces--shared-package).                                                  |
| Devcontainer        | [`.devcontainer/`](./.devcontainer)                  | Monorepo development container (workspace + PostgreSQL) for VS Code / Dev Containers. See [Devcontainer](#devcontainer).               |

### Repository layout

This repository is an **npm workspace** monorepo: one root `package.json`, one
root `package-lock.json`, and three workspace packages. Both services build
from the repo root so `npm ci` can see every workspace manifest.

```
.
├── package.json          # Root workspace manifest (workspaces: packages/*, backend, frontend)
├── package-lock.json     # SINGLE lockfile for the whole repo
├── .npmrc                # legacy-peer-deps=true (see "npm workspaces & shared package")
├── .dockerignore         # Build-context ignore for the repo-root builds
├── Makefile              # All orchestration (Docker Compose + cleanup)
├── docker-compose.yml    # Base compose definition (prod target)
├── docker-compose.dev.yml# Dev overlay (development target + bind mounts)
├── .env.example          # Env template (copy to .env)
├── .devcontainer/        # Monorepo dev container (Dockerfile + compose + bootstrap)
├── secrets/              # Docker secrets (gitignored, .gitkeep kept)
│   ├── postgres_password.sec
│   ├── admin_password.sec   # Admin seed secret (consumed by `make seed-admin`)
│   └── seed_api_key.sec     # Seeder/import API key (consumed by `make seed`)
├── packages/shared/      # @ft/shared — code/types used by BOTH applications
│   ├── src/config/       # PERMISSIONS, ROLES, ERROR_CODES, schema defaults
│   ├── src/access-control.ts  # Better Auth ac / user / admin roles
│   └── src/database/schema/  # Drizzle tables + inferred row types
├── backend/              # Express + Drizzle ORM + TypeScript API (port 3001, 3002)
│   ├── scripts/          # `build-migrations.sh`, `seed-admin.ts`, `seed-users.ts`, …
│   ├── drizzle/          # GENERATED migrations — committed, applied at startup
│   └── Dockerfile        # base / deps / development / builder / prod-deps / prod
├── frontend/             # Next.js app (port 3000)
│   └── Dockerfile        # base / deps / development / builder / prod
├── seeder/               # Data seeder (profile: seed)
│   └── Dockerfile
└── infra/nginx/          # Reserved for a future reverse proxy (empty scaffolding)
```

### npm workspaces & shared package

`@ft/shared` ships **TypeScript source, with no build step**. Each consumer
compiles it:

| Consumer   | Mechanism                                                                     |
| :--------- | :---------------------------------------------------------------------------- |
| `backend`  | `tsx` (dev + prod runtime) and `tsc` (typecheck)                                |
| `frontend` | Next `transpilePackages: ["@ft/shared"]`                                       |
| `tests`    | Vitest/Vite resolves the workspace symlink to its real path and transforms it  |

Subpath exports keep the surface explicit:

| Specifier                    | Contents                                       |
| :--------------------------- | :--------------------------------------------- |
| `@ft/shared`                 | Everything (barrel)                            |
| `@ft/shared/config`          | `PERMISSIONS`, `ROLES`, `ERROR_CODES`, …      |
| `@ft/shared/access-control`  | `ac`, `user`, `admin` (Better Auth roles)      |
| `@ft/shared/schema`          | Drizzle tables + inferred row types            |

Two rules keep this working:

1. **No path aliases inside `@ft/shared`.** Next, tsx, and Vite all resolve path
   aliases against the *consumer's* tsconfig, so an `@/…` import inside the
   package would silently resolve to the consumer's own `src/`. Shared code uses
   relative imports only.
2. **The frontend must import schema types with `import type`.** They are erased
   at build time; a value import would pull `drizzle-orm` and the entire schema
   into the browser bundle.

`.npmrc` sets `legacy-peer-deps=true`. `better-auth` declares `drizzle-kit` and
`vitest` as *optional peer* dependencies; without this flag npm records them as
reachable from a production edge and `npm ci --omit=dev` keeps installing them,
shipping ~26 MB of dev tooling into the production image.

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

Both Dockerfiles use a `node:26-alpine` base and build from the **repo root**
(they are npm workspaces). The compose files select the final target via
`build.target`:

**Backend** ([`backend/Dockerfile`](./backend/Dockerfile))

| Target     | What it does                                                                                  |
| :--------- | :--------------------------------------------------------------------------------------------- |
| `base`     | `WORKDIR /workspace` — the workspace root                                                     |
| `deps`     | `npm ci` with the full dev tree                                                                 |
| `development` | `deps` + source; `tsx watch`                                                                  |
| `builder`  | `deps` + source; runs `build:migrations`, then `build` (a `tsc --noEmit` gate)                |
| `prod-deps` | `base` + `npm ci --omit=dev` — the production dependency tree only                           |
| `prod`     | runtime image: `prod-deps` + source + `packages/`; runs `tsx`                                  |

**Frontend** ([`frontend/Dockerfile`](./frontend/Dockerfile))

| Target       | What it does                                                                                       |
| :----------- | :-------------------------------------------------------------------------------------------------- |
| `base`       | `WORKDIR /workspace`                                                                                 |
| `deps`       | `npm ci` with the full dev tree                                                                       |
| `development`| `deps` + source; `next dev`                                                                          |
| `builder`    | `deps` + source; `next build` → standalone output                                                     |
| `prod`       | standalone output only. Because `outputFileTracingRoot` is the repo root, the standalone tree mirrors the repo: the entrypoint is `frontend/server.js`, not `server.js` |

#### Why `npm prune` is not used

In a workspace, `npm prune --omit=dev` reports "up to date" and removes nothing —
it reifies against a lockfile that still lists devDependencies. The production
image therefore gets a **fresh `npm ci --omit=dev`** in its own `prod-deps`
stage rather than a prune of the builder's tree.

#### Dependency installs are scoped per service

npm hoists the whole workspace into one `node_modules`, so a plain `npm ci`
installs every service's dependencies into every image. Each stage therefore
scopes its install:

| Stage                | Command                                             |
| :------------------- | :-------------------------------------------------- |
| backend `deps`       | `npm ci --workspace @ft/backend`                    |
| backend `prod-deps`  | `npm ci --omit=dev --workspace @ft/backend`         |
| frontend `deps`      | `npm ci --workspace @ft/frontend`                   |

This keeps each image free of the other service's packages — notably, the
production backend image no longer ships `next` and `react` (132 vs 294
directories).

Only the manifests each service actually needs are copied into its install
stages: `backend` and `packages/shared` for the backend image, `frontend` and
`packages/shared` for the frontend image. The two services share no code, so
neither image needs the other's manifest, and `npm ci` completes against the
root lockfile with the other workspace simply absent. (`COPY --link . /workspace/`
later in the `development`/`builder` stages pulls in the whole repo regardless,
by which point the install has already run.)

#### The backend runs TypeScript directly

There is no compiled `dist/`. The backend runs under `tsx` in development **and
production**, so `npm run build` is a `tsc --noEmit` typecheck gate rather than
an emit step. `tsx` is therefore a runtime `dependency`, as is
`@electric-sql/pglite` (statically imported by `src/database/db.ts`, so it would
crash the container if pruned).

### Database migrations

| Phase      | What happens                                                                                     | Tool                     |
| :--------- | :------------------------------------------------------------------------------------------------ | :----------------------- |
| Build time | `build:migrations` runs drizzle-kit against `packages/shared`, emitting `backend/drizzle/`          | `drizzle-kit` (dev only) |
| Repo       | `backend/drizzle/` is **committed** so every environment applies identical SQL                      | —                        |
| Deploy     | The entrypoint applies pending migrations before the server starts                                  | `drizzle-orm` migrator  |

`drizzle-kit` is a devDependency and is **absent from the runtime image**. The
migration set is fixed at build time rather than diffed against the live schema
while the app boots.

Custom SQL that drizzle-kit cannot express (extensions, triggers, functions)
lives in `backend/src/database/migrations/*.sql` and is spliced into an empty
`--custom` migration by [`build-migrations.sh`](./backend/scripts/build-migrations.sh).
The script is idempotent — re-running emits nothing new.

**After changing the Drizzle schema**, regenerate and commit:

```bash
npm run build:migrations --workspace @ft/backend
```

### Admin bootstrapping

Admin creation is a **separate, explicit, idempotent operation**, not a side
effect of every container start:

```bash
make seed-admin          # stack must be running
```

It uses the project's pinned `better-auth` rather than `npx auth@latest`, which
downloads unpinned code at deploy time. If the admin already exists the script
exits without touching the account, so re-running can never create a duplicate
or reset a rotated password.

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
| `POSTGRES_PASSWORD_FILE` | `/run/secrets/postgres_password` | Docker secret file path for the DB password.               |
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

- **Files**: `secrets/postgres_password.sec`, `secrets/admin_password.sec` and `secrets/seed_api_key.sec`. The `.gitkeep` placeholder is committed to preserve the directory structure; the secret files themselves are gitignored and written with mode `0600`.
- **Bootstrap**: the Makefile's idempotent `secrets` target (a prerequisite of `make up`, `make seed` and `make seed-admin`) prompts once for each missing value with hidden input and writes it without a trailing newline. Existing files are never overwritten, so local secrets survive repeated runs. In a non-interactive context (e.g. CI), a missing file is a hard error — create it beforehand instead of relying on a placeholder.
- **Usage**: mounted by the `db` container at `/run/secrets/postgres_password` via `POSTGRES_PASSWORD_FILE`. The backend reads the same file to build its DB connection; no `DATABASE_URL` env var is used.
- **Admin secret**: `secrets/admin_password.sec` mounted at `/run/secrets/admin_password` via `ADMIN_PASSWORD_FILE`. Consumed by `make seed-admin` (`backend/scripts/seed-admin.ts`), which is idempotent — see [Admin bootstrapping](#admin-bootstrapping).
- **Seeder secret**: `secrets/seed_api_key.sec` mounted at `/run/secrets/seed_api_key` via `SEED_API_KEY_FILE`. The backend import middleware and seeder read this file.

### First-time setup

`make up` is enough: it copies `.env.example` to `.env` and prompts for each
missing secret before the stack starts. The prompt can also be run on its own:

```bash
make secrets
```

Each value is entered once with echo disabled. To create the files
non-interactively instead (CI, scripts), write them yourself:

```bash
printf '%s' 'your-postgres-password' > secrets/postgres_password.sec
printf '%s' 'your-admin-password'    > secrets/admin_password.sec
printf '%s' 'your-seed-api-key'      > secrets/seed_api_key.sec
chmod 600 secrets/*.sec
```

Use real values before deploying. Existing files are never overwritten — delete
one and re-run `make secrets` to rotate it. If a `secrets/` dir is missing,
`mkdir -p secrets`.

---

## Prerequisites

| Tool                                      | Required for      | Notes                                                                                                                                       |
| :---------------------------------------- | :---------------- | :------------------------------------------------------------------------------------------------------------------------------------------ |
| **GNU Make** + **Bash**                   | All               | All commands go through `make`.                                                                                                             |
| **Docker Engine** + **Compose**           | Container targets | Required for `make up` / `make down` etc.                                                                                                   |
| **VS Code** + **Dev Containers** extension | Optional          | Opens the whole monorepo in one container; see [Devcontainer](#devcontainer). Podman works through its Docker-compatible socket.            |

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

### Devcontainer

The `.devcontainer/` directory provides a single **monorepo** development
container instead of one container per service. It is for editing and running
the repository, not for replacing the compose stack: `make up` / `make down`
still manage the application stack and are meant to run on the host.

Open the repository with **Dev Containers: Reopen in Container**
(`F1` → *Dev Containers: Reopen in Container*).

- **One install, one workspace.** `npm ci` installs every workspace into the
  shared root `node_modules`, which is masked by named volumes so host-built
  modules never leak into the container. The same volumes are reused on
  rebuild; re-run `npm ci` after `package-lock.json` changes.
- **Database.** `db` publishes `5432` and is reachable from the workspace as
  `db` (`DATABASE_HOST` is overridden for the container). It uses the same
  `secrets/postgres_password.sec` as the compose stack, so the two cannot
  disagree. Because the port is the same as the stack's database, stop a
  running `make up` stack before opening the devcontainer.
- **Migrations.** `postStartCommand` runs
  [`.devcontainer/post-start.sh`](./.devcontainer/post-start.sh), which applies
  `backend/drizzle/` on every start, mirroring `backend/entrypoint.sh`. It is
  idempotent.
- **Running the apps.** The same start script launches both dev servers
  detached, so `http://localhost:3000` and `http://localhost:3001` answer as
  soon as the window is attached. Servers that are already running are left
  alone, so restarting the container never starts a second copy. Output goes to
  `/tmp/`, which is reset when the container is recreated:

  Drizzle Studio on `:3002`:
  `npm run db:studio --workspace @ft/backend`.

- **No Docker socket.** The devcontainer does not mount the host container
  runtime, so `make up` / `make down` are not available inside it. Run those on
  the host; use the devcontainer for editing, app dev servers and tests.
- **Flatpak VS Code.** The Dev Containers CLI generates a
  `Dockerfile-with-features` in `os.tmpdir()`. A Flatpak app gets a private
  `/tmp`, but `podman-compose` runs in the host namespace and cannot read it
  (`Dockerfile not found in /tmp/devcontainercli-…`). Point the app's temp
  directory at a host-visible path once, then fully restart VS Code:

  ```bash
  mkdir -p ~/.var/app/com.visualstudio.code/cache/devcontainer-tmp
  flatpak override --user \
    --env=TMPDIR=$HOME/.var/app/com.visualstudio.code/cache/devcontainer-tmp \
    com.visualstudio.code
  ```

  Revert with `flatpak override --user --unset-env=TMPDIR com.visualstudio.code`.

  The directory accumulates `devcontainercli-*` and `container-features` files
  over time; with VS Code closed, clear it with
  `rm -rf ~/.var/app/com.visualstudio.code/cache/devcontainer-tmp/*` (keep the
  directory itself — the override points at it).

---

## Makefile Command Reference

All commands go through `make`. The environment defaults to `dev`; add `prod` to switch to the production compose file (`docker-compose.yml` only). Service names are passed as positional arguments (e.g., `make logs backend`).

### Stack control

| Command               | Description                                                                     |
| :-------------------- | :------------------------------------------------------------------------------ |
| `make up`             | Build and start the dev stack (foreground). Auto-creates `.env`.                |
| `make up prod`        | Build and start the prod stack (detached).                                      |
| `make up <service>`   | Start only the specified service(s) (e.g. `make up backend`, `make up seeder`). `seeder` delegates to `make seed`. |
| `make secrets`        | Prompt once for any missing secret files under `secrets/` (hidden input). |
| `make seed [prod]`    | Build, run, and delete the one-shot `seeder` (container + image).                            |
| `make seed-admin [prod]` | Bootstrap the admin account in a running backend (idempotent).                          |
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
- **Volume masking**: named volumes are mounted over `node_modules` to prevent host-installed packages (compiled against different glibc/node versions) from leaking into Alpine containers, and to avoid root-owned files blocking host deletes. Because npm workspaces **hoist to the repo root**, the mask that matters is `*/root_node_modules` at `/workspace/node_modules`; the per-service `frontend_node_modules` / `backend_node_modules` volumes cover the few packages that could not be hoisted (the frontend's `@types/node` ^20 and `typescript` ^5 conflict with the backend's ^26 / ^6). The root volumes are **deliberately separate per service** — sharing one would let whichever container starts first seed the other with a different hoisted tree.
- **Shared package bind mount**: `./packages` is mounted into both services, so editing `@ft/shared` hot-reloads the backend (`tsx watch`) and the frontend (Turbopack).

---

## Maintaining This Document

Keep this file in sync with the code it describes. Each section has a single source of truth:

| Section                                               | Source of truth                                                                                          | Update when                                                        |
| :---------------------------------------------------- | :------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------- |
| [Overview](#overview) / repo layout                   | Directory structure, root files                                                                          | Adding/removing a top-level dir or compose file.                   |
| [Services table](#architecture--container-targets)    | [`docker-compose.yml`](./docker-compose.yml)                                                             | Adding a service, changing ports, container names, or base images. |
| [Build targets](#multi-stage-build-targets)           | [`frontend/Dockerfile`](./frontend/Dockerfile), [`backend/Dockerfile`](./backend/Dockerfile)             | Changing stages, base images, `NODE_ENV`, or entrypoints.          |
| [Env vars & secrets](#environment-variables--secrets) | [`.env.example`](./.env.example), [`docker-compose.yml`](./docker-compose.yml) `environment:`/`secrets:` | Adding/renaming env vars, secret files, or their wiring.           |
| [Make targets](#makefile-command-reference)           | [`Makefile`](./Makefile) `up`/`down`/`shell`/`logs`/`secrets`/`clean`/`fclean`/`restart`/`rebuild`/`help` text                         | Adding/renaming a target or verb.                                  |
| [Devcontainer](#devcontainer)                         | [`.devcontainer/`](./.devcontainer) (`Dockerfile`, `compose.yaml`, `devcontainer.json`, `initialize.sh`)  | Changing the dev image, services, mounts, ports, or lifecycle commands. |
| [Networking & security](#networking--security)        | [`docker-compose.yml`](./docker-compose.yml) networks/secrets/healthchecks                               | Changing topology, secrets handling, or healthchecks.              |

### Edit checklist

1. Make the code change first, then update the matching table row(s) above in the same commit.
2. Keep `.env.example` and the [env vars table](#environment-variables--secrets) identical — `.env.example` is the canonical list.
3. Keep the [build-target table](#multi-stage-build-targets) and both Dockerfiles identical (stage names, base image tags).
4. Re-read this file's ToC links after structural edits (anchor names must stay in sync).
