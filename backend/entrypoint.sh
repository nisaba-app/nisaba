#!/bin/sh
set -eu

: "${POSTGRES_USER:?POSTGRES_USER is required}"
: "${DATABASE_HOST:?DATABASE_HOST is required}"
: "${POSTGRES_DB:?POSTGRES_DB is required}"


npm run db:generate
npm run db:migrate

exec "$@"
