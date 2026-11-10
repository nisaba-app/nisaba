# ----------------------------------------------------------------------------
# ft_transcendence — Docker / Podman Compose workflow.
#
#   make up [dev|prod] [service...] [ENGINE=docker|podman]
#   make down [service...] [dev|prod]
#   make shell [service...] [dev|prod]
#   make logs [service...] [dev|prod]
# ----------------------------------------------------------------------------

# Force GNU Make to execute commands using bash
# Flags make it exit on error (-e), fail on unset variable (-u), capture
# hidden failures inside piped commands (-o pipefail) instead of the status
# of the final command and tells the shell to interpret recipes as
# non-interactive commands (-c, this flag is set by default if none specified)
SHELL := /bin/bash
.SHELLFLAGS := -eu -o pipefail -c

.DEFAULT_GOAL := help

# Deletes failed targets.
.DELETE_ON_ERROR:

# Disables messages when entering and leaving directories
MAKEFLAGS += --no-print-directory

# Container runtime detection (Docker/Podman).
# Can be overridden: `make up ENGINE=podman` or `ENGINE=docker`
ENGINE ?= $(shell \
	if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then \
		echo docker; \
	elif command -v podman >/dev/null 2>&1; then \
		echo podman; \
	elif command -v docker >/dev/null 2>&1; then \
		echo docker; \
	fi)

ifeq ($(ENGINE),podman)
# Prefer standalone podman-compose (no socket required); 
# fall back to `podman compose`
COMPOSE_BIN ?= $(shell \
	if command -v podman-compose >/dev/null 2>&1; then \
		echo podman-compose; \
	elif podman compose version >/dev/null 2>&1; then \
		echo "podman compose"; \
	fi)
export PODMAN_COMPOSE_WARNING_LOGS ?= false
else
COMPOSE_BIN ?= $(if $(ENGINE),$(ENGINE) compose,)
endif

DEV_COMPOSE  := $(COMPOSE_BIN) -f docker-compose.yml -f docker-compose.dev.yml
PROD_COMPOSE := $(COMPOSE_BIN) -f docker-compose.yml

# Local artifacts created by a host-side `npm install` / `next build`.
DEV_ARTIFACTS := node_modules frontend/node_modules backend/node_modules \
								 packages/shared/node_modules frontend/.next frontend/next-env.d.ts

# Dummy targets so extra words (dev/prod/services) don't break make.
.PHONY: dev prod seeder backend frontend db nginx

dev prod seeder backend frontend db:
	@:

# Native parsing.
ALL_ARGS   := $(MAKECMDGOALS)
ENV_ARG    := $(filter prod,$(ALL_ARGS))
ENV        := $(if $(ENV_ARG),prod,dev)
DETACH     := $(if $(ENV_ARG),-d,)
COMPOSE    := $(if $(ENV_ARG),$(PROD_COMPOSE),$(DEV_COMPOSE))

# Remove target and environment words, leaving only service names.
ARGS       := $(filter-out up down shell logs clean fclean help .env secrets certs dev prod restart rebuild seed seed-admin require-runtime,$(ALL_ARGS))
HAS_SEEDER := $(filter seeder,$(ARGS))
PROFILE    := $(if $(HAS_SEEDER),--profile seed,)
NO_DEPS    := $(if $(HAS_SEEDER),--no-deps,)

.PHONY: up
up: require-runtime .env secrets certs
ifeq ($(HAS_SEEDER),)
	$(COMPOSE) $(PROFILE) up $(NO_DEPS) --build $(DETACH) $(ARGS)
else
	@$(MAKE) --no-print-directory seed $(ENV_ARG)
endif

.PHONY: down
down: require-runtime
	$(COMPOSE) $(PROFILE) down $(ARGS)

.PHONY: shell
shell: require-runtime
	$(COMPOSE) $(PROFILE) exec $(if $(ARGS),$(firstword $(ARGS)),backend) sh -c "exec sh"

.PHONY: restart
restart: require-runtime
	$(COMPOSE) restart $(ARGS)

.PHONY: rebuild
rebuild: require-runtime
ifeq ($(HAS_SEEDER),)
	$(COMPOSE) $(PROFILE) up $(NO_DEPS) --build --force-recreate $(DETACH) $(ARGS)
else
	@$(MAKE) --no-print-directory seed $(ENV_ARG)
endif

# Compose labels identifying this project's one-off seeder container.
SEED_LABELS := --filter "label=com.docker.compose.service=seeder" \
               --filter "label=com.docker.compose.project.working_dir=$(CURDIR)"

# Run the seeder, then remove its container and image.
.PHONY: seed
seed: require-runtime .env secrets
	@cleanup() { \
		echo "[seeder] removing seeder container and image"; \
		ids=$$($(ENGINE) ps -aq $(SEED_LABELS) 2>/dev/null || true); \
		imgs=$$($(ENGINE) inspect --format '{{.Image}}' $$ids 2>/dev/null || true); \
		[ -z "$$ids" ] || $(ENGINE) rm -f $$ids >/dev/null 2>&1 || true; \
		[ -z "$$imgs" ] || $(ENGINE) image rm -f $$imgs >/dev/null 2>&1 || true; \
	}; \
	trap cleanup EXIT; \
	$(COMPOSE) --profile seed up --no-deps --build \
		--abort-on-container-exit --exit-code-from seeder seeder

.PHONY: logs
logs: require-runtime
	$(COMPOSE) $(PROFILE) logs -f $(ARGS)

.PHONY: seed-admin
seed-admin: require-runtime .env secrets
	@status=0; \
	$(COMPOSE) exec -T backend npm run seed:admin || status=$$?; \
	exit $$status

# ---------------------------------------------------------------------------
# Help
# ---------------------------------------------------------------------------
.PHONY: help
help:
	@echo "Usage: make <target> [args...] [ENGINE=docker|podman]"
	@echo ""
	@echo "  up [dev|prod] [service...]      Start stack / services"
	@echo "  down [dev|prod] [service...]    Stop/remove stack or services"
	@echo "  seed [dev|prod]                 Run seeder, then delete its container + image"
	@echo "  seed-admin [dev|prod]           Bootstrap the admin account (idempotent)"
	@echo "  secrets                         Prompt for missing secret files under ./secrets"
	@echo "  shell [dev|prod] [service...]   Shell in service (default: backend)"
	@echo "  restart [dev|prod] [service...] Restart stack / services"
	@echo "  rebuild [dev|prod] [service...] Rebuild and recreate stack / services"
	@echo "  logs [dev|prod] [service...]    Tail logs (default: all)"
	@echo "  clean                           Stop dev + remove artifacts"
	@echo "  fclean                          Full purge"
	@echo ""
	@echo "Detected ENGINE=$(or $(ENGINE),none) | COMPOSE_BIN=$(or $(COMPOSE_BIN),none)"
	@echo ""
	@echo "Examples:"
	@echo "  make up                         Start dev stack (auto-detected engine)"
	@echo "  make up ENGINE=podman           Force Podman"
	@echo "  make up prod                    Start prod (detached)"
	@echo "  make up backend                 Start just backend"
	@echo "  make seed                       Run seeder (cleans up after itself)"
	@echo "  make up seeder                  Same as make seed"
	@echo "  make seed-admin                 Bootstrap the admin account (stack must be up)"
	@echo "  make secrets                    Prompt for any missing secret values"
	@echo "  make shell frontend             Shell into frontend"
	@echo "  make restart                    Restart stack"
	@echo "  make restart backend            Restart dev backend"
	@echo "  make rebuild                    Rebuild and recreate dev stack"
	@echo "  make rebuild prod backend       Rebuild prod backend"
	@echo "  make logs seeder                Tail seeder"

# ---------------------------------------------------------------------------
# Cleanup
# ---------------------------------------------------------------------------
CLEAN_COMPOSE := $(DEV_COMPOSE) --profile seed

.PHONY: clean fclean
clean: require-runtime
	$(CLEAN_COMPOSE) down -v 2>/dev/null || true
	$(PROD_COMPOSE) --profile seed down -v 2>/dev/null || true
	rm -rf $(DEV_ARTIFACTS)

fclean: require-runtime
	$(CLEAN_COMPOSE) down -v --rmi all --remove-orphans 2>/dev/null || $(CLEAN_COMPOSE) down -v 2>/dev/null || true
	$(PROD_COMPOSE) --profile seed down -v --rmi all --remove-orphans 2>/dev/null || $(PROD_COMPOSE) --profile seed down -v 2>/dev/null || true
	rm -rf $(DEV_ARTIFACTS)

# ---------------------------------------------------------------------------
# Prerequisites
# ---------------------------------------------------------------------------
.PHONY: require-runtime
require-runtime:
	@if [ -z "$(ENGINE)" ]; then \
		echo "[ERROR] Neither Docker nor Podman CLI usable from this shell"; \
		exit 1; \
	fi
	@command -v $(ENGINE) >/dev/null 2>&1 || { echo "[ERROR] $(ENGINE) CLI not found"; exit 1; }
	@if [ -z "$(COMPOSE_BIN)" ]; then \
		echo "[ERROR] No compose provider found for $(ENGINE) (install docker compose, podman compose, or podman-compose)"; exit 1; \
	fi

.env:
	@if [ ! -f .env ]; then \
		echo "[WARN] .env missing. Copying .env.example ..."; \
		cp .env.example .env 2>/dev/null || touch .env; \
	fi

.PHONY: secrets
secrets:
	@mkdir -p secrets; \
	for secret in postgres_password admin_password seed_api_key; do \
		file="secrets/$$secret.sec"; \
		if [ -f "$$file" ]; then continue; fi; \
		if [ ! -t 0 ]; then \
			echo "[ERROR] $$file is missing and stdin is not a terminal."; \
			exit 1; \
		fi; \
		value=""; \
		while [ -z "$$value" ]; do \
			IFS= read -rs -p "$$secret ($$file): " value || { echo; exit 1; }; \
			echo; \
		done; \
		printf '%s' "$$value" > "$$file"; \
		chmod 600 "$$file"; \
	done

.PHONY: certs
certs:
	@if [ ! -f secrets/ssl_certificate.crt ] || [ ! -f secrets/ssl_certificate_key.key ]; then \
		echo "[INFO] Generating certificates ..."; \
		openssl req -x509 -noenc \
						-days 365 \
						-newkey rsa:2048 \
						-subj "/CN=transcendence" \
						-keyout secrets/ssl_certificate_key.key \
						-out secrets/ssl_certificate.crt; \
	fi
