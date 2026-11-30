#!/bin/sh
# Restore a plain-SQL backup into the PostgreSQL database with a *clear*
# restore: terminate clients, DROP DATABASE ... WITH (FORCE), recreate an empty
# database owned by the application role, then replay the dump.
#
# The replay runs psql with -v ON_ERROR_STOP=1, so restore aborts on the first
# error instead of silently producing a partial schema.
#
# Goes through scripts/make/run.sh, so the same ENV / SECRETS injection as
# every other compose command applies. psql runs *inside* the database
# container; see scripts/db/restore-inside.sh. Credentials never touch the host.
#
# Safety: stop the application first (e.g. `make down`, or
# `docker compose stop backend`) for a guaranteed-clean restore. WITH (FORCE)
# disconnects clients, and the backend re-runs idempotent drizzle migrations on
# container start, but a live app must not reconnect mid-restore.
#
# Usage: sh scripts/make/db-restore.sh <backup.sql>
set -eu
IFS=

. ./scripts/make/lib.sh

DB_SERVICE=${DB_SERVICE:-database}

[ "$#" -eq 1 ] || die "usage: make restore BACKUP=path/to/backup.sql"
backup=$1
[ -f "$backup" ] || die "backup file not found: $backup"
[ -r "$backup" ] || die "backup file not readable: $backup"
[ -s "$backup" ] || die "backup file is empty: $backup"

info "restoring $backup into service '$DB_SERVICE' (database will be dropped and recreated)"

sh scripts/make/run.sh exec -T "$DB_SERVICE" sh -c "$(cat scripts/db/restore-inside.sh)" sh \
	< "$backup" || die "restore failed"

info "restore complete"
