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
  cp src/database/migrations/enable_pg_trgm.sql "$TRGM_FILE"
  echo "Contenido escrito en $TRGM_FILE"
else
  echo "Migración enable_pg_trgm ya existe, se omite."
fi

# Genera la migración custom del trigger soft-delete si no existe
if ! ls drizzle/*_user_soft_delete.sql >/dev/null 2>&1; then
  echo "Generando migración user_soft_delete..."
  npx drizzle-kit generate --custom --name user_soft_delete

  TRIGGER_FILE=$(ls drizzle/*_user_soft_delete.sql)
  cp src/database/migrations/user-soft-delete.sql "$TRIGGER_FILE"
  echo "Contenido del trigger escrito en $TRIGGER_FILE"
else
  echo "Migración user_soft_delete ya existe, se omite."
fi

npm run db:generate
npm run db:migrate

exec "$@"
