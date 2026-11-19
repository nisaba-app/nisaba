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
	command -v infisical >/dev/null 2>&1 ||
		die "SECRETS=infisical but the 'infisical' CLI is not installed"
	[ -f .infisical.yaml ] ||
		die "SECRETS=infisical but .infisical.yaml is missing"

	# Project ID comes from .infisical.yaml; ENV selects the Infisical env.
	# Build the compose file list into positional args so the verb and service
	# names stay quoted exactly as passed in.
	if [ "$ENV" = dev ]; then
		set -- -f docker-compose.yml -f docker-compose.dev.yml "$@"
	else
		set -- -f docker-compose.yml "$@"
	fi
	exec env COMPOSE_PROJECT_NAME="$COMPOSE_PROJECT_NAME" \
		infisical run --env "$ENV" --silent -- docker compose "$@"
fi

# SECRETS=env: compose interpolates ${...} from .env and the ambient env.
[ -f .env ] || die "SECRETS=env but .env is missing; run 'make env' first"
compose "$@"
