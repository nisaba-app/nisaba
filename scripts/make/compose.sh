#!/bin/sh
# Thin passthrough for the everyday compose verbs.
#
# Usage: sh scripts/make/compose.sh <up|down|restart|rebuild|logs|shell> [service...]
set -eu

. ./scripts/make/lib.sh

validate_config

[ "$#" -gt 0 ] || die "usage: sh scripts/make/compose.sh <verb> [service...]"
verb=$1
shift

DB_SERVICE=${DB_SERVICE:-database}
BACKUP_DIR=${BACKUP_DIR:-.database_backups}

case "$verb" in
	up | down | restart | rebuild | logs | shell) ;;
	*) die "unknown compose verb: '$verb'" ;;
esac

case "$verb" in
	up)
		# Default: dev foreground, prod detached. DETACH overrides.
		case "${DETACH:-}" in
			1 | true | yes) detach=-d ;;
			0 | false | no) detach= ;;
			*) if [ "$ENV" = prod ]; then detach=-d; else detach=; fi ;;
		esac
		latest=
		for candidate in "$BACKUP_DIR"/backup_*.sql; do
			[ -f "$candidate" ] && latest=$candidate
		done
		if [ "$#" -eq 0 ] && [ -n "$latest" ]; then
			info "restoring $latest before start"
			sh scripts/make/run.sh up -d --wait "$DB_SERVICE"
			sh scripts/make/db-restore-latest.sh
		fi
		# $detach is deliberately unquoted: empty means "no flag".
		# shellcheck disable=SC2086
		sh scripts/make/run.sh up --build $detach "$@"
		;;

	rebuild)
		sh scripts/make/run.sh up --build --force-recreate "$@"
		;;

	down)
		sh scripts/make/run.sh down --remove-orphans "$@"
		;;

	restart)
		sh scripts/make/run.sh restart "$@"
		;;

	logs)
		sh scripts/make/run.sh logs -f "$@"
		;;

	shell)
		[ "$#" -gt 0 ] || set -- backend
		sh scripts/make/run.sh exec "$1" sh
		;;
esac
