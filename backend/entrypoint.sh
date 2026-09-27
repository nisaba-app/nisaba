#!/bin/sh
set -eu

: "${POSTGRES_USER:?POSTGRES_USER is required}"
: "${DATABASE_HOST:?DATABASE_HOST is required}"
: "${POSTGRES_DB:?POSTGRES_DB is required}"

mkdir -p drizzle

# Generate an empty drizzle custom migration and replace with actual SQL
generate_custom_migration() {
  local src="src/database/migrations/$1" name="$2"

  for existing in drizzle/[0-9]*_"${name}".sql; do
    if [ -f "$existing" ]; then
      echo "Migration '${name}' already present ($existing). Omitted."
      return 0
    fi
  done

  # Generate empty migration (drizzle-kit assigns sequential number)
  npm run db:generate -- --custom --name="${name}" --prefix="index"

  # Find generated file and replace content
  for f in drizzle/[0-9]*_"${name}".sql; do
    [ -f "$f" ] || continue
    echo "Replacing content of $f with $src"
    cp "$src" "$f"
  done
}

generate_custom_migration "enable_pg_trgm.sql" "enable_pg_trgm"

# Schema generation (gets next available index, no collision)
npm run db:generate

generate_custom_migration "user-soft-delete.sql" "user_soft_delete"
generate_custom_migration "user-ban-comments.sql" "user_ban_comments"

npm run db:migrate

# Seed original admin account via Better Auth CLI
if [ -n "${ADMIN_EMAIL:-}" ]; then
  (
    set -- --email "$ADMIN_EMAIL" --name "${ADMIN_NAME:-Admin}" --role "${ADMIN_ROLE:-admin}" --config src/lib/auth.ts --force --yes
    if [ -n "${ADMIN_PASSWORD_FILE:-}" ] && [ -r "$ADMIN_PASSWORD_FILE" ]; then
      set -- "$@" --password "$(cat "$ADMIN_PASSWORD_FILE" | tr -d '\n')"
    fi
    if [ -n "${ADMIN_FULLNAME:-}" ]; then
      set -- "$@" --data "{\"fullName\":\"$ADMIN_FULLNAME\"}"
    fi
    npx auth@latest create-admin "$@" || true
  )
fi

exec "$@"
