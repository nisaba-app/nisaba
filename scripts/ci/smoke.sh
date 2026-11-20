#!/bin/sh
# Validate and smoke-test the docker compose stacks.
#
# Expected env comes from scripts/ci/env.sh (via setup-ci-env). This script
# owns all compose invocation details so they are identical in CI and locally.

set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
cd "$ROOT"

COMPOSE_PROJECT_NAME=${COMPOSE_PROJECT_NAME:-ft_transcendence_ci}
STACK_WAIT_TIMEOUT=${STACK_WAIT_TIMEOUT:-300}
export COMPOSE_PROJECT_NAME

PROD_FILES="-f docker-compose.yml"
DEV_FILES="-f docker-compose.yml -f docker-compose.dev.yml"

: "${APP_HTTPS_PORT:?setup-ci-env must run before smoke.sh}"

# Compose mounts secrets at these container paths. The host paths emitted by
# env.sh are for Vitest only; override them for the compose process.
POSTGRES_DB_FILE=/run/secrets/postgres_db
POSTGRES_USER_FILE=/run/secrets/postgres_user
POSTGRES_PASSWORD_FILE=/run/secrets/postgres_password
BETTER_AUTH_SECRET_FILE=/run/secrets/better_auth_secret
GOOGLE_CLIENT_SECRET_FILE=/run/secrets/google_client_secret
FORTYTWO_CLIENT_SECRET_FILE=/run/secrets/fortytwo_client_secret
GMAIL_APP_PASSWORD_FILE=/run/secrets/gmail_app_password
ADMIN_PASSWORD_FILE=/run/secrets/admin_password
SEED_API_KEY_FILE=/run/secrets/seed_api_key
export POSTGRES_DB_FILE POSTGRES_USER_FILE POSTGRES_PASSWORD_FILE
export BETTER_AUTH_SECRET_FILE GOOGLE_CLIENT_SECRET_FILE
export FORTYTWO_CLIENT_SECRET_FILE GMAIL_APP_PASSWORD_FILE
export ADMIN_PASSWORD_FILE SEED_API_KEY_FILE

dump_diagnostics() {
	printf '%s\n' '::group::Compose diagnostics'
	printf '%s\n' '--- compose ps ---'
	# shellcheck disable=SC2086
	docker compose $PROD_FILES ps -a || true
	printf '%s\n' '--- compose logs ---'
	# shellcheck disable=SC2086
	docker compose $PROD_FILES logs --tail 200 || true
	printf '%s\n' '::endgroup::'
}

cleanup() {
	status=$?
	if [ "$status" -ne 0 ]; then
		dump_diagnostics
	fi
	# shellcheck disable=SC2086
	docker compose $PROD_FILES down --remove-orphans --volumes >/dev/null 2>&1 || true
	exit "$status"
}
trap cleanup EXIT

# 1. Both file sets must interpolate and validate without starting anything.
printf '%s\n' 'Validating prod compose file...'
# shellcheck disable=SC2086
docker compose $PROD_FILES config -q
printf '%s\n' 'Validating dev overlay...'
# shellcheck disable=SC2086
docker compose $DEV_FILES config -q

# 2. Full prod smoke: build, start, wait for every healthcheck.
printf '%s\n' 'Starting prod stack...'
# shellcheck disable=SC2086
docker compose $PROD_FILES up --build -d --wait \
	--wait-timeout "$STACK_WAIT_TIMEOUT"

# 3. Probe only what nginx publishes. Backend health is covered by the compose
#    healthcheck and depends_on conditions, not by curling internal ports.
BASE_URL="https://localhost:${APP_HTTPS_PORT}"
CURL="curl --fail --silent --show-error --insecure --retry 15 --retry-connrefused --retry-delay 2"

# shellcheck disable=SC2086
$CURL "$BASE_URL/healthz" -o /dev/null -w 'nginx  /healthz -> %{http_code}\n'
# shellcheck disable=SC2086
$CURL "$BASE_URL/" -o /dev/null -w 'frontend /      -> %{http_code}\n'

# 4. Reclaim ports, then prove the dev overlay still builds. A second full
#    `up` mostly re-tests bind mounts and doubles the runtime.
# shellcheck disable=SC2086
docker compose $PROD_FILES down --remove-orphans --volumes
printf '%s\n' 'Building dev overlay targets...'
# shellcheck disable=SC2086
docker compose $DEV_FILES build frontend backend

printf '%s\n' 'Compose smoke checks passed.'
