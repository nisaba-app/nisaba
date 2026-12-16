#!/bin/sh
# Restore newest backup in $BACKUP_DIR via db-restore.sh (latest_backup in lib.sh).
set -eu
IFS=

. ./scripts/make/lib.sh

BACKUP_DIR=${BACKUP_DIR:-.database_backups}

newest=$(latest_backup "$BACKUP_DIR")

[ -n "$newest" ] || die "no backups found in $BACKUP_DIR"

info "latest backup: $newest"
exec sh scripts/make/db-restore.sh "$newest"
