#!/bin/sh
# Create a timestamped plain-SQL backup of the PostgreSQL database.
#
# Writes $BACKUP_DIR/backup_YYYYMMDD_HHMMSS.sql atomically: pg_dump streams to
# a temporary file first, and the final name only appears once pg_dump has
# exited successfully. On any failure no partial backup is left behind.
#
# Goes through scripts/make/run.sh, so the same ENV / SECRETS injection as
# every other compose command applies. pg_dump runs *inside* the database
# container (matching the server's PostgreSQL version); credentials are read
# from the container's mounted secret files (POSTGRES_USER_FILE /
# POSTGRES_DB_FILE, guaranteed by docker-compose.yml), never from the host.
set -eu
IFS=

. ./scripts/make/lib.sh

DB_SERVICE=${DB_SERVICE:-database}
BACKUP_DIR=${BACKUP_DIR:-.database_backups}

stamp=$(date +%Y%m%d_%H%M%S)
name="backup_${stamp}.sql"
dest="$BACKUP_DIR/$name"
tmp="$BACKUP_DIR/.$name.$$.tmp"

mkdir -p "$BACKUP_DIR"

# Never leave a partial temporary dump behind.
trap 'rm -f "$tmp"' 0 1 2 3 15

[ ! -e "$dest" ] || die "backup already exists: $dest"

info "dumping database in service '$DB_SERVICE' to $dest"

sh scripts/make/run.sh exec -T "$DB_SERVICE" sh -c '
	set -eu
	db_user=$(cat "$POSTGRES_USER_FILE")
	db_name=$(cat "$POSTGRES_DB_FILE")
	exec pg_dump -w -p "${POSTGRES_PORT:-5432}" -U "$db_user" -d "$db_name"
' > "$tmp" || die "pg_dump failed; no backup written"

[ -s "$tmp" ] || die "pg_dump produced empty output; no backup written"

mv "$tmp" "$dest"
info "backup written: $dest"
