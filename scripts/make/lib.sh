#!/bin/sh
# Shared configuration for the thin compose interface.
# Sourced by the other scripts in scripts/make/; never executed directly.
set -eu

# Make passes these explicitly; the defaults keep the scripts usable directly
# from a shell.
ENV=${ENV:-dev}
SECRETS=${SECRETS:-infisical}
COMPOSE_PROJECT_NAME=${COMPOSE_PROJECT_NAME:-ft_transcendence}
INFISICAL_AUTH=${INFISICAL_AUTH:-auto}
# Optional compose --env-file, used by `make demo` to keep its generated
# example environment separate from a developer's .env.
COMPOSE_ENV_FILE=${COMPOSE_ENV_FILE:-}

die() {
	printf '[make] ERROR: %s\n' "$*" >&2
	exit 1
}

info() {
	printf '[make] %s\n' "$*"
}

# Only two environments and two secret sources exist; anything else is a
# configuration error, never a silent fallback.
validate_config() {
	case "$ENV" in
		dev | prod) ;;
		*) die "ENV must be 'dev' or 'prod' (got: '$ENV')" ;;
	esac

	case "$SECRETS" in
		infisical | env) ;;
		*) die "SECRETS must be 'infisical' or 'env' (got: '$SECRETS')" ;;
	esac

	if [ "$SECRETS" = infisical ]; then
		case "$INFISICAL_AUTH" in
			auto | user | machine) ;;
			*) die "INFISICAL_AUTH must be 'auto', 'user', or 'machine' (got: '$INFISICAL_AUTH')" ;;
		esac
	fi

	command -v docker >/dev/null 2>&1 || die "docker CLI not found"
	docker compose version >/dev/null 2>&1 || die "docker compose plugin not available"
}

# Run docker compose with the file set selected by ENV: dev merges base and
# overlay, prod uses the base file only. No other script knows about layering.
compose() {
	if [ -n "$COMPOSE_ENV_FILE" ]; then
		set -- --env-file "$COMPOSE_ENV_FILE" "$@"
	fi
	if [ "$ENV" = dev ]; then
		COMPOSE_PROJECT_NAME="$COMPOSE_PROJECT_NAME" docker compose \
			-f docker-compose.yml -f docker-compose.dev.yml "$@"
	else
		COMPOSE_PROJECT_NAME="$COMPOSE_PROJECT_NAME" docker compose \
			-f docker-compose.yml "$@"
	fi
}

# Print newest backup in $1: greatest trailing _YYYYMMDD_HHMMSS stamp (any
# prefix), never mtime. Ties: greatest basename; other files ignored.
# Git LFS pointer files (demo backup committed but not yet fetched with
# `git lfs pull`) are ignored: replaying one would feed pointer text to psql.
latest_backup() {
	newest_backup=
	newest_stamp=
	for candidate in "$1"/*; do
		[ -f "$candidate" ] || continue
		name=${candidate##*/}
		time_part=${name##*_}
		time_part=${time_part%%.*}
		date_part=${name%_*}
		date_part=${date_part##*_}
		case "$date_part$time_part" in
			*[!0-9]*) continue ;;
		esac
		[ "${#date_part}" -eq 8 ] && [ "${#time_part}" -eq 6 ] || continue
		case "$(head -n 1 "$candidate" 2>/dev/null)" in
			"version https://git-lfs.github.com/spec/v1") continue ;;
		esac
		stamp="${date_part}_${time_part}"
		if [ -z "$newest_backup" ] || [ "$stamp" \> "$newest_stamp" ] ||
			[ "$stamp" = "$newest_stamp" ]; then
			newest_backup=$candidate
			newest_stamp=$stamp
		fi
	done

	[ -n "$newest_backup" ] && printf '%s\n' "$newest_backup"
	return 0
}

# Host-generated artifacts. Container-side node_modules live in named volumes
# and are removed by `down -v`.
remove_host_artifacts() {
	set -- frontend/.next frontend/next-env.d.ts
	for path do
		if [ -e "$path" ]; then
			info "removing $path"
			rm -rf "$path"
		fi
	done
}

# Named volumes created by the compose files, including the five dev masking
# volumes. Removing them by name catches volumes left behind by stale projects.
remove_project_volumes() {
	set -- frontend_next frontend_root_node_modules frontend_node_modules \
		backend_root_node_modules backend_node_modules \
		public database_data database_backups
	for name do
		volume="${COMPOSE_PROJECT_NAME}_${name}"
		if docker volume inspect "$volume" >/dev/null 2>&1; then
			info "removing volume $volume"
			docker volume rm "$volume"
		fi
	done
}
