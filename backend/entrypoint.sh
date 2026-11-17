#!/bin/sh
set -eu

: "${POSTGRES_USER_FILE:?POSTGRES_USER_FILE is required}"
: "${POSTGRES_DB_FILE:?POSTGRES_DB_FILE is required}"
: "${POSTGRES_PASSWORD_FILE:?POSTGRES_PASSWORD_FILE is required}"
: "${POSTGRES_CONTAINER_URL:?POSTGRES_CONTAINER_URL is required}"

# The --workspace flag is required: WORKDIR is /workspace/backend, and npm
# otherwise resolves scripts against the workspace root manifest.
npm run migrate --workspace @ft/backend

exec "$@"