#!/bin/sh
# Restore the newest backup_*.sql in $BACKUP_DIR.
#
# Backup names are backup_YYYYMMDD_HHMMSS.sql, so reverse lexicographic order
# is reverse chronological order. All real work is delegated to db-restore.sh.
set -eu
IFS=

. ./scripts/make/lib.sh

BACKUP_DIR=${BACKUP_DIR:-.database_backups}

# `ls` sorts; -r reverses. Unmatched glob -> no backups.
newest=$(ls -1r "$BACKUP_DIR"/backup_*.sql 2>/dev/null | sed -n '1p')

[ -n "$newest" ] || die "no backups found in $BACKUP_DIR"

info "latest backup: $newest"
exec sh scripts/make/db-restore.sh "$newest"
