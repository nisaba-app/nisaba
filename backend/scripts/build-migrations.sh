#!/bin/sh
# -----------------------------------------------------------------------------
# Build-time migration generation.
#
# Runs at Docker BUILD time (where devDependencies, and therefore drizzle-kit,
# are available) instead of at container startup.
#
# Idempotent
# -----------------------------------------------------------------------------
set -eu

CUSTOM_SRC_DIR="src/database/migrations"

# Allocate an empty drizzle-kit custom migration and replace its body with the
# hand-written SQL from $1. Skips cleanly if the migration already exists.
generate_custom_migration() {
  src="$CUSTOM_SRC_DIR/$1"
  name="$2"

  if [ ! -f "$src" ]; then
    echo "[migrations] ERROR: missing custom migration source '$src'" >&2
    exit 1
  fi

  # The glob is intentionally unquoted so it can expand to zero matches; the
  # `[ -f ]` test below is what actually detects an existing migration.
  for existing in drizzle/[0-9]*_"${name}".sql; do
    if [ -f "$existing" ]; then
      echo "[migrations] '$name' already present ($existing) — left as is."
      return 0
    fi
  done

  npm run db:generate -- --custom --name="${name}" --prefix="index"

  for f in drizzle/[0-9]*_"${name}".sql; do
    [ -f "$f" ] || continue
    echo "[migrations] injecting $src -> $f"
    cp "$src" "$f"
  done
}

mkdir -p drizzle

# pg_trgm first: it is an extension, so it must exist before any index that
# depends on it is created by a later schema migration.
generate_custom_migration "enable_pg_trgm.sql" "enable_pg_trgm"

# Schema migrations (takes the next free index).
npm run db:generate

# Triggers/functions, after the tables they attach to exist.
generate_custom_migration "user-soft-delete.sql" "user_soft_delete"
generate_custom_migration "user-ban-comments.sql" "user_ban_comments"

echo "[migrations] build-time generation complete:"
ls -1 drizzle