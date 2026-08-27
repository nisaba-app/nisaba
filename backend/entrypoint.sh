#!/bin/sh
set -eu

if [ -n "${POSTGRES_PASSWORD_FILE:-}" ] &&
   [ -r "$POSTGRES_PASSWORD_FILE" ]; then
  POSTGRES_PASSWORD="$(cat "$POSTGRES_PASSWORD_FILE")"
else
  POSTGRES_PASSWORD="${POSTGRES_PASSWORD:-password}"
fi

: "${POSTGRES_USER:?POSTGRES_USER is required}"
: "${DATABASE_HOST:?DATABASE_HOST is required}"
: "${POSTGRES_DB:?POSTGRES_DB is required}"


npm run db:generate
npm run db:migrate

exec "$@"
