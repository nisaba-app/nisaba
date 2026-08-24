#!/bin/sh
set -e

# Build DATABASE_URL dynamically from elements + POSTGRES_PASSWORD_FILE
if [ -n "${POSTGRES_PASSWORD_FILE}" ] && [ -r "${POSTGRES_PASSWORD_FILE}" ]; then
  POSTGRES_PASSWORD=$(cat "${POSTGRES_PASSWORD_FILE}")
else
  POSTGRES_PASSWORD=${POSTGRES_PASSWORD:-password}
fi

export DATABASE_URL="postgres://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${DATABASE_HOST}:5432/${POSTGRES_DB}"

# Generate migrations (no-op if schema unchanged) then apply any pending.
npm run db:generate || true
npm run db:migrate

exec "$@"
