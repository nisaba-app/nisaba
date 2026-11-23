#!/bin/sh
# Inject secrets with Infisical, then exec the wrapped command.
#
# Two modes:
#   user    - rely on the logged-in CLI and .infisical.yaml (no extra flags)
#   machine - authenticate a machine identity and pass --projectId
set -eu

. ./scripts/make/lib.sh

command -v infisical >/dev/null 2>&1 ||
	die "SECRETS=infisical but the 'infisical' CLI is not installed"
[ -f .infisical.yaml ] ||
	die "SECRETS=infisical but .infisical.yaml is missing"

project_id=$(
	sed -n '
		/^[[:space:]]*project-id:/ {
			s/^[[:space:]]*project-id:[[:space:]]*//
			s/[[:space:]]*#.*$//
			s/[[:space:]]//g
			p
		}
	' .infisical.yaml
)

[ -n "$project_id" ] ||
	die ".infisical.yaml has no secrets-management.project-id"
case "$project_id" in
	*[!0-9A-Fa-f-]*) die "unexpected project-id in .infisical.yaml: '$project_id'" ;;
esac

case "$INFISICAL_AUTH" in
	user)
		machine=0
		;;
	machine)
		machine=1
		;;
	auto)
		if [ -n "${INFISICAL_TOKEN:-}" ] ||
			[ -n "${INFISICAL_UNIVERSAL_AUTH_CLIENT_ID:-}" ] ||
			[ -n "${INFISICAL_UNIVERSAL_AUTH_CLIENT_SECRET:-}" ]; then
			machine=1
		else
			machine=0
		fi
		;;
esac

if [ "$machine" -eq 1 ]; then
	if [ -z "${INFISICAL_TOKEN:-}" ]; then
		[ -n "${INFISICAL_UNIVERSAL_AUTH_CLIENT_ID:-}" ] &&
			[ -n "${INFISICAL_UNIVERSAL_AUTH_CLIENT_SECRET:-}" ] ||
			die "machine auth needs INFISICAL_TOKEN or INFISICAL_UNIVERSAL_AUTH_CLIENT_ID/SECRET"

		# The CLI reads INFISICAL_UNIVERSAL_AUTH_CLIENT_ID/SECRET directly;
		# passing them as flags would expose the secret in the process list.
		token=$(infisical login --method=universal-auth --plain --silent) ||
			die "infisical machine login failed"

		[ -n "$token" ] || die "infisical machine login returned an empty token"

		INFISICAL_TOKEN=$token
		export INFISICAL_TOKEN
	fi

	set -- --projectId "$project_id" --env "$ENV" --silent -- "$@"
else
	# The CLI auto-detects INFISICAL_TOKEN even without --token. Remove it so
	# "user" really uses the cached login and .infisical.yaml.
	unset INFISICAL_TOKEN
	set -- --env "$ENV" --silent -- "$@"
fi

exec infisical run "$@"
