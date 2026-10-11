#!/bin/sh
set -eu

: "${POSTGRES_USER:?POSTGRES_USER is required}"
: "${DATABASE_HOST:?DATABASE_HOST is required}"
: "${POSTGRES_DB:?POSTGRES_DB is required}"

# The --workspace flag is required: WORKDIR is /workspace/backend, and npm
# otherwise resolves scripts against the workspace root manifest.
npm run migrate --workspace @ft/backend

exec "$@"