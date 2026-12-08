#!/bin/sh
# One-command demo: launch the production stack with example secrets and
# restore data.
#
# Everything is self-contained and disposable:
#   - .env.demo is generated from the reviewed .env.example template plus
#     hardcoded example values for the secrets normally injected by the vault.
#   - A throwaway self-signed TLS certificate is generated under .demo/.
#   - The newest database_backup/backup_*.sql is restored before the backend
#     starts, so migrations run against the restored schema.
set -eu

. ./scripts/make/lib.sh

DEMO_ENV_FILE=${DEMO_ENV_FILE:-.env.demo}
DEMO_TLS_DIR=${DEMO_TLS_DIR:-.demo/tls}
DEMO_WAIT_TIMEOUT=${DEMO_WAIT_TIMEOUT:-300}
DEMO_PROJECT_NAME=${DEMO_PROJECT_NAME:-${COMPOSE_PROJECT_NAME}_demo}
DB_SERVICE=${DB_SERVICE:-database}
BACKUP_DIR=${BACKUP_DIR:-database_backup}

# Always run the production file set, with example secrets and an isolated
# compose project so a restore never touches the developer's database volume.
ENV=prod
SECRETS=env
COMPOSE_PROJECT_NAME=$DEMO_PROJECT_NAME
COMPOSE_ENV_FILE=$DEMO_ENV_FILE
export ENV SECRETS COMPOSE_PROJECT_NAME COMPOSE_ENV_FILE

validate_config

[ -f .env.example ] || die ".env.example is missing"

# Compose environment: reviewed defaults + example secret values.
info "writing demo environment to $DEMO_ENV_FILE"

cp .env.example "$DEMO_ENV_FILE"
chmod 600 "$DEMO_ENV_FILE"

cat >> "$DEMO_ENV_FILE" <<'EOF'

## Demo secrets
# Hardcoded example values for the variables normally injected by the vault.
# POSTGRES_USER matches the role used by the committed database backups.
POSTGRES_DB=nisaba_demo
POSTGRES_USER=db_user
POSTGRES_PASSWORD=demo_postgres_password
BETTER_AUTH_SECRET=demo_better_auth_secret_at_least_32_chars
GOOGLE_CLIENT_ID=demo-google-client-id
GOOGLE_CLIENT_SECRET=demo-google-client-secret
FORTYTWO_CLIENT_ID=demo-fortytwo-client-id
FORTYTWO_CLIENT_SECRET=demo-fortytwo-client-secret
GMAIL_ADDRESS=demo@example.test
GMAIL_APP_PASSWORD=demo-gmail-app-password
ADMIN_NAME=demo_admin
ADMIN_FULLNAME="Demo Admin"
ADMIN_ROLE=admin
ADMIN_EMAIL=demo-admin@example.test
ADMIN_PASSWORD=demo_admin_password
NGINX_HTTP_PORT=8080
NGINX_HTTPS_PORT=8443
EOF

# Throwaway TLS material for nginx (PEM values are passed as ambient env
# because they contain newlines, which an env file cannot represent).
mkdir -p "$DEMO_TLS_DIR"
chmod 700 "$DEMO_TLS_DIR"

demo_cert=$DEMO_TLS_DIR/cert.pem
demo_key=$DEMO_TLS_DIR/key.pem

if [ ! -s "$demo_cert" ] || [ ! -s "$demo_key" ]; then
	command -v openssl >/dev/null 2>&1 ||
		die "openssl is required to generate the demo TLS certificate"
	info "generating demo TLS certificate in $DEMO_TLS_DIR"
	openssl req -x509 -newkey rsa:2048 -nodes -days 365 \
		-keyout "$demo_key" \
		-out "$demo_cert" \
		-subj '/CN=localhost' \
		-addext 'subjectAltName=DNS:localhost,IP:127.0.0.1' \
		>/dev/null 2>&1
	chmod 600 "$demo_key"
fi

SSL_CERTIFICATE=$(cat "$demo_cert")
SSL_CERTIFICATE_KEY=$(cat "$demo_key")
export SSL_CERTIFICATE SSL_CERTIFICATE_KEY

# Start the database, restore the newest backup, then start everything.
# Restoring before the backend starts avoids concurrent connections and lets
# the entrypoint migrations run against the restored schema.
info "starting '$DB_SERVICE' for restore"
sh scripts/make/run.sh up -d --wait --wait-timeout "$DEMO_WAIT_TIMEOUT" "$DB_SERVICE"

latest=$(ls -1r "$BACKUP_DIR"/backup_*.sql 2>/dev/null | sed -n '1p')

if [ -n "$latest" ]; then
	info "restoring latest database backup: $latest"
	sh scripts/make/db-restore-latest.sh
else
	info "no backups in $BACKUP_DIR; starting with an empty database"
fi

info "starting the full stack"
sh scripts/make/run.sh up --build -d --wait --wait-timeout "$DEMO_WAIT_TIMEOUT"

https_port=${APP_HTTPS_PORT:-$(sed -n 's/^APP_HTTPS_PORT=//p' "$DEMO_ENV_FILE" | sed -n '1p')}
info "demo project: $COMPOSE_PROJECT_NAME"
info "demo ready at https://localhost:${https_port:-8443}"
info "tear down with: make down COMPOSE_PROJECT_NAME=$COMPOSE_PROJECT_NAME SECRETS=env COMPOSE_ENV_FILE=$DEMO_ENV_FILE"
