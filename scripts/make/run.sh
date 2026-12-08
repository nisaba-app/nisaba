#!/bin/sh
# The single injection boundary: run a compose command with the chosen secret
# source. Every compose invocation goes through this script.
#
# Usage: sh scripts/make/run.sh <compose verb> [args...]
set -eu

. ./scripts/make/lib.sh

validate_config

[ "$#" -gt 0 ] || die "run.sh needs a compose verb"

if [ "$SECRETS" = infisical ]; then
	# ENV selects the Infisical env; scripts/make/infisical.sh adds --projectId
	# only when machine credentials are in use. Build the compose file list
	# into positional args so the verb and service names stay quoted exactly as
	# passed in.
	if [ "$ENV" = dev ]; then
		set -- -f docker-compose.yml -f docker-compose.dev.yml "$@"
	else
		set -- -f docker-compose.yml "$@"
	fi
	if [ -n "$COMPOSE_ENV_FILE" ]; then
		set -- --env-file "$COMPOSE_ENV_FILE" "$@"
	fi
	exec env COMPOSE_PROJECT_NAME="$COMPOSE_PROJECT_NAME" \
		sh scripts/make/infisical.sh docker compose "$@"
fi

# SECRETS=env: compose interpolates ${...} from .env and the ambient env.
if [ -n "$COMPOSE_ENV_FILE" ]; then
	[ -f "$COMPOSE_ENV_FILE" ] ||
		die "SECRETS=env but COMPOSE_ENV_FILE='$COMPOSE_ENV_FILE' is missing"
else
	[ -f .env ] || die "SECRETS=env but .env is missing; run 'make env' first"
fi
compose "$@"
