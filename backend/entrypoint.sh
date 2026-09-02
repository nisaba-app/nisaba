#!/bin/sh
set -eu

: "${POSTGRES_USER:?POSTGRES_USER is required}"
: "${DATABASE_HOST:?DATABASE_HOST is required}"
: "${POSTGRES_DB:?POSTGRES_DB is required}"

# Solo genera la migración custom de pg_trgm si no existe ya una
if ! ls drizzle/*_enable_pg_trgm.sql >/dev/null 2>&1; then
  echo "Generando migración enable_pg_trgm..."
  npx drizzle-kit generate --custom --name enable_pg_trgm
  
  TRGM_FILE=$(ls drizzle/*_enable_pg_trgm.sql)
  echo "CREATE EXTENSION IF NOT EXISTS pg_trgm;" > "$TRGM_FILE"
  echo "Contenido escrito en $TRGM_FILE"
else
  echo "Migración enable_pg_trgm ya existe, se omite."
fi

npm run db:generate
npm run db:migrate

exec "$@"
