#!/bin/sh
# Generate a complete, self-contained CI environment for this repository.
#
# Outputs:
#   - $CI_DIR/env          sourceable flat env (handy for local reproduction)
#   - $CI_DIR/secrets/*    host secret files for Vitest
#   - $CI_DIR/tls/*        throwaway self-signed certificate for nginx
#   - $GITHUB_ENV          exported into subsequent Actions steps

set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
cd "$ROOT"

CI_DIR=${CI_ENV_DIR:-$ROOT/.ci}
GENERATE_TLS=${CI_GENERATE_TLS:-1}

mkdir -p "$CI_DIR"
CI_DIR=$(CDPATH= cd -- "$CI_DIR" && pwd)
SECRETS_DIR="$CI_DIR/secrets"
TLS_DIR="$CI_DIR/tls"
ENV_FILE="$CI_DIR/env"

mkdir -p "$SECRETS_DIR" "$TLS_DIR"
chmod 700 "$CI_DIR" "$SECRETS_DIR" "$TLS_DIR"
: > "$ENV_FILE"

GITHUB_ENV_FILE=${GITHUB_ENV:-}

shell_quote() {
	printf "%s" "$1" | sed "s/'/'\\\\''/g"
}

emit() {
	key=$1
	value=$2
	if [ -n "$GITHUB_ENV_FILE" ]; then
		printf '%s=%s\n' "$key" "$value" >> "$GITHUB_ENV_FILE"
	fi
	printf "%s='%s'\n" "$key" "$(shell_quote "$value")" >> "$ENV_FILE"
}

# Write a multi-line value (PEM) to $GITHUB_ENV using its heredoc syntax.
emit_file() {
	key=$1
	file=$2
	delimiter="__CI_${key}__"
	if [ -n "$GITHUB_ENV_FILE" ]; then
		{
			printf '%s<<%s\n' "$key" "$delimiter"
			cat "$file"
			printf '%s\n' "$delimiter"
		} >> "$GITHUB_ENV_FILE"
	fi
	printf "%s='%s'\n" "$key" "$(shell_quote "$(cat "$file")")" >> "$ENV_FILE"
}

write_secret() {
	name=$1
	value=$2
	printf '%s\n' "$value" > "$SECRETS_DIR/$name"
	chmod 600 "$SECRETS_DIR/$name"
}

# Throwaway secret values.
POSTGRES_DB=ft_transcendence_ci
POSTGRES_USER=ft_ci
POSTGRES_PASSWORD=ci_postgres_password
BETTER_AUTH_SECRET=ci_better_auth_secret_at_least_32_chars
GOOGLE_CLIENT_ID=ci-google-client-id
GOOGLE_CLIENT_SECRET=ci-google-client-secret
FORTYTWO_CLIENT_ID=ci-fortytwo-client-id
FORTYTWO_CLIENT_SECRET=ci-fortytwo-client-secret
GMAIL_ADDRESS=ci@example.test
GMAIL_APP_PASSWORD=ci-gmail-app-password
ADMIN_NAME=ciadmin
ADMIN_FULLNAME="CI Admin"
ADMIN_EMAIL=admin@example.test
ADMIN_PASSWORD=ci_admin_password
ADMIN_ROLE=admin
SEED_API_KEY=ci-seed-api-key

write_secret postgres_db "$POSTGRES_DB"
write_secret postgres_user "$POSTGRES_USER"
write_secret postgres_password "$POSTGRES_PASSWORD"
write_secret better_auth_secret "$BETTER_AUTH_SECRET"
write_secret google_client_secret "$GOOGLE_CLIENT_SECRET"
write_secret fortytwo_client_secret "$FORTYTWO_CLIENT_SECRET"
write_secret gmail_app_password "$GMAIL_APP_PASSWORD"
write_secret admin_password "$ADMIN_PASSWORD"
write_secret seed_api_key "$SEED_API_KEY"

# Non-secret settings required by docker-compose.yml and its includes.
APP_HTTP_PORT=${APP_HTTP_PORT:-8080}
APP_HTTPS_PORT=${APP_HTTPS_PORT:-8443}
APP_URL=${APP_URL:-https://localhost:${APP_HTTPS_PORT}}
APP_ALLOWED_ORIGINS=${APP_ALLOWED_ORIGINS:-${APP_URL},https://127.0.0.1:${APP_HTTPS_PORT}}
PAGE_TITLE="Example"
NEXT_PUBLIC_PAGE_TITLE=${PAGE_TITLE}
NEXT_PUBLIC_APP_URL=${APP_URL:-https://localhost:${APP_HTTPS_PORT}}
NGINX_HTTP_PORT=${NGINX_HTTP_PORT:-8080}
NGINX_HTTPS_PORT=${NGINX_HTTPS_PORT:-8443}

emit APP_HTTP_PORT "$APP_HTTP_PORT"
emit APP_HTTPS_PORT "$APP_HTTPS_PORT"
emit APP_URL "$APP_URL"
emit APP_ALLOWED_ORIGINS "$APP_ALLOWED_ORIGINS"
emit PAGE_TITLE "$PAGE_TITLE"
emit NEXT_PUBLIC_PAGE_TITLE "$NEXT_PUBLIC_PAGE_TITLE"
emit NEXT_PUBLIC_APP_URL "$NEXT_PUBLIC_APP_URL"

emit POSTGRES_PORT 5432
emit POSTGRES_CONTAINER_URL postgres://database:5432
emit DB_DRIVER ""
emit PGLITE_DATA_DIR ./.pglite
emit MIGRATIONS_FOLDER drizzle

emit BACKEND_PORT 3001
emit BACKEND_CONTAINER_URL http://backend:3001
emit BETTER_AUTH_URL "${BETTER_AUTH_URL:-$APP_URL}"

emit FRONTEND_PORT 3000
emit FRONTEND_CONTAINER_URL http://frontend:3000

# Container-internal nginx listeners. Host ports above map to these.
emit NGINX_HTTP_PORT "$NGINX_HTTP_PORT"
emit NGINX_HTTPS_PORT "$NGINX_HTTPS_PORT"
emit NGINX_WORKER_PROCESSES auto
emit WORKER_CONNECTIONS 1024
emit CLIENT_BODY_TIMEOUT 10
emit KEEPALIVE_TIMEOUT 60
emit HTTP2 on
emit HTTP3 off
emit NGINX_PORT_IN_REDIRECT on

emit MODSEC_RULE_ENGINE DetectionOnly
emit BLOCKING_PARANOIA 3
emit ANOMALY_INBOUND 3
emit ANOMALY_OUTBOUND 2
emit MODSEC_REQ_BODY_ACCESS on
emit MODSEC_RESP_BODY_ACCESS on
emit MODSEC_AUDIT_ENGINE RelevantOnly
emit MODSEC_AUDIT_LOG /var/log/modsecurity/audit.log
emit MODSEC_AUDIT_LOG_FORMAT JSON
emit MODSEC_AUDIT_LOG_TYPE Serial
emit MODSEC_AUDIT_LOG_PARTS ABIJDEFHZ

emit CHUNK_SIZE 500
emit MAX_RESULTS 3000
emit MIRROR pglaf
emit LOCAL_ARCHIVE /data/rdf-files.tar.bz2
emit INCLUDE_LICENSED false
emit CONTINUE_ON_ERROR false
emit USE_WIKI_IMAGES false

emit NEXT_TELEMETRY_DISABLED 1
emit NPM_CONFIG_FUND false
emit NPM_CONFIG_UPDATE_NOTIFIER false
emit CI true

# Secret values. Compose uses these as environment-backed secret sources.
emit POSTGRES_DB "$POSTGRES_DB"
emit POSTGRES_USER "$POSTGRES_USER"
emit POSTGRES_PASSWORD "$POSTGRES_PASSWORD"
emit BETTER_AUTH_SECRET "$BETTER_AUTH_SECRET"
emit GOOGLE_CLIENT_ID "$GOOGLE_CLIENT_ID"
emit GOOGLE_CLIENT_SECRET "$GOOGLE_CLIENT_SECRET"
emit FORTYTWO_CLIENT_ID "$FORTYTWO_CLIENT_ID"
emit FORTYTWO_CLIENT_SECRET "$FORTYTWO_CLIENT_SECRET"
emit GMAIL_ADDRESS "$GMAIL_ADDRESS"
emit GMAIL_APP_PASSWORD "$GMAIL_APP_PASSWORD"
emit ADMIN_NAME "$ADMIN_NAME"
emit ADMIN_FULLNAME "$ADMIN_FULLNAME"
emit ADMIN_EMAIL "$ADMIN_EMAIL"
emit ADMIN_PASSWORD "$ADMIN_PASSWORD"
emit ADMIN_ROLE "$ADMIN_ROLE"
emit SEED_API_KEY "$SEED_API_KEY"

emit POSTGRES_DB_FILE "$SECRETS_DIR/postgres_db"
emit POSTGRES_USER_FILE "$SECRETS_DIR/postgres_user"
emit POSTGRES_PASSWORD_FILE "$SECRETS_DIR/postgres_password"
emit BETTER_AUTH_SECRET_FILE "$SECRETS_DIR/better_auth_secret"
emit GOOGLE_CLIENT_SECRET_FILE "$SECRETS_DIR/google_client_secret"
emit FORTYTWO_CLIENT_SECRET_FILE "$SECRETS_DIR/fortytwo_client_secret"
emit GMAIL_APP_PASSWORD_FILE "$SECRETS_DIR/gmail_app_password"
emit ADMIN_PASSWORD_FILE "$SECRETS_DIR/admin_password"
emit SEED_API_KEY_FILE "$SECRETS_DIR/seed_api_key"

if [ "$GENERATE_TLS" = "1" ]; then
	command -v openssl >/dev/null 2>&1 || {
		printf 'openssl is required to generate CI TLS material\n' >&2
		exit 1
	}
	openssl req -x509 -newkey rsa:2048 -nodes -days 1 \
		-keyout "$TLS_DIR/key.pem" \
		-out "$TLS_DIR/cert.pem" \
		-subj '/CN=localhost' \
		-addext 'subjectAltName=DNS:localhost,IP:127.0.0.1' \
		>/dev/null 2>&1
	chmod 600 "$TLS_DIR/key.pem"
	emit_file SSL_CERTIFICATE "$TLS_DIR/cert.pem"
	emit_file SSL_CERTIFICATE_KEY "$TLS_DIR/key.pem"
fi

printf 'CI environment written to %s\n' "$CI_DIR"
