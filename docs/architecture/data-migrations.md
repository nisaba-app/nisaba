# Data migrations

This document defines the canonical migration workflow for the backend database. For the read/write code convention, see [Data access](./data-access.md).

## Canonical source of truth

- **Canonical path:** `backend/drizzle/` (versioned SQL migration files plus `backend/drizzle/meta/_journal.json` and snapshots).
- This is the **only** migration source applied at runtime or by Drizzle Kit migration commands.
- Do not add a second migration source folder.

## How migrations are applied

- **Runtime runner:** `backend/src/database/migrate.ts`.
  - Applies migrations with the Drizzle migrator from `MIGRATIONS_FOLDER` (default: `drizzle`).
  - Uses a dedicated database connection/pool for migrations (not the application pool).
- **Container startup:** `backend/entrypoint.sh` runs migrations before starting the server:
  - `npm run migrate --workspace @ft/backend`
- **Local/CLI commands** (from the repo root, workspace context):
  - `npm run db:migrate --workspace @ft/backend` — applies migrations via Drizzle Kit (`backend/drizzle.config.ts`, `out: ./drizzle`).
  - `npm run migrate --workspace @ft/backend` — runs the runtime migrator (`tsx ./src/database/migrate.ts`).

`backend/drizzle.config.ts` is the Drizzle Kit configuration (schema: `../packages/shared/src/database/schema/index.ts`, output: `./drizzle`).

## Adding a schema migration

1. Edit the schema in `packages/shared/src/database/schema/*`.
2. Generate the migration (from the repo root):
   - `npm run db:generate --workspace @ft/backend`
3. Drizzle Kit creates the next `backend/drizzle/00xx_*.sql` file and updates `backend/drizzle/meta/` (including `_journal.json`). Review the generated SQL.
4. Commit the generated migration SQL and meta/journal changes together with the schema change.

## Adding a hand-written/custom SQL migration

Use this for SQL that is not derived from schema diff generation (for example extensions, triggers, or data backfills) when a migration is required:

1. Generate an empty custom migration file (from the repo root):
   - `npm run db:generate --workspace @ft/backend -- --custom --name=<snake_name>`
2. Edit the generated `backend/drizzle/00xx_<snake_name>.sql` file.
3. Review and commit the generated SQL and meta/journal changes.

Do not hand-create migration files in ad-hoc folders.

## Rules

- Commit migrations only under `backend/drizzle/`.
- Do not add a second migration source folder.
- Do not edit migrations that have already been applied to shared or production environments; add a new migration instead.
- Do not generate migrations at Docker image build time.
- Keep schema changes and their generated migration/meta files in the same change.

## Legacy note (issue #220)

`backend/src/database/migrations/` and `backend/scripts/build-migrations.sh` (`build:migrations`) were a legacy duplicate migration path (duplicate SQL and build-time generation/copying into `backend/drizzle/`). They were removed by issue #220. Do not reintroduce a second migration source folder or build-time migration generation; `backend/drizzle/` is the only canonical migration source.
