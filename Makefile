# ----------------------------------------------------------------------------
# ft_transcendence — direct Docker workflow.
#
#   make up [dev|prod] [service...]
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

DEV_COMPOSE  := docker compose -f docker-compose.yml -f docker-compose.dev.yml
PROD_COMPOSE := docker compose -f docker-compose.yml

# Local artifacts created by a host-side `npm install` / `next build`.
DEV_ARTIFACTS := node_modules frontend/node_modules backend/node_modules \
                 packages/shared/node_modules frontend/.next frontend/next-env.d.ts

# Dummy targets so extra words (dev/prod/services) don't break make.
.PHONY: dev prod seeder backend frontend db

# Use no-op so MAKECMDGOALS they are not treated as real targets
dev prod seeder backend frontend db:
	@:

# Native parsing. 
# MAKECMDGOALS holds every word after "make".
# Filter extracts env (prod/dev), detach flag, compose file, and service args.
ALL_ARGS  := $(MAKECMDGOALS)
ENV_ARG   := $(filter prod,$(ALL_ARGS))
ENV       := $(if $(ENV_ARG),prod,dev)
DETACH    := $(if $(ENV_ARG),-d,)
COMPOSE   := $(if $(ENV_ARG),$(PROD_COMPOSE),$(DEV_COMPOSE))

# Remove target and environment words, leaving only service name for docker cmds
ARGS      := $(filter-out up down shell logs clean fclean help .env secrets dev prod restart rebuild seed seed-admin,$(ALL_ARGS))
HAS_SEEDER := $(filter seeder,$(ARGS))
PROFILE    := $(if $(HAS_SEEDER),--profile seed,)
NO_DEPS    := $(if $(HAS_SEEDER),--no-deps,)

.PHONY: up
up: require-docker .env secrets
ifeq ($(HAS_SEEDER),)
	$(COMPOSE) $(PROFILE) up $(NO_DEPS) --build $(DETACH) $(ARGS)
else
	@$(MAKE) --no-print-directory seed $(ENV_ARG)
endif

.PHONY: down
down: require-docker
	$(COMPOSE) $(PROFILE) down $(ARGS)

.PHONY: shell
shell: require-docker
	$(COMPOSE) $(PROFILE) exec -it $(if $(ARGS),$(firstword $(ARGS)),backend) sh -c "exec sh"

.PHONY: restart
restart: require-docker
	$(COMPOSE) restart $(ARGS)

.PHONY: rebuild
rebuild: require-docker
ifeq ($(HAS_SEEDER),)
	$(COMPOSE) $(PROFILE) up $(NO_DEPS) --build --force-recreate $(DETACH) $(ARGS)
else
	@$(MAKE) --no-print-directory seed $(ENV_ARG)
endif

# Seeder is one-shot: run it attached so the container's exit code is observed,
# then delete the container and its image so no seed artifact survives the run.
# --exit-code-from is required; plain `compose up` swallows a non-zero exit.
.PHONY: seed
seed: require-docker .env secrets
	@status=0; \
	$(COMPOSE) --profile seed up --no-deps --build \
		--abort-on-container-exit --exit-code-from seeder seeder || status=$$?; \
	seed_image=$$($(COMPOSE) --profile seed images -q seeder); \
	echo "[seed] removing seeder container and image"; \
	$(COMPOSE) --profile seed rm -f seeder >/dev/null || true; \
	if [ -n "$$seed_image" ]; then docker image rm -f "$$seed_image" >/dev/null || true; fi; \
	exit $$status

.PHONY: logs
logs: require-docker
	$(COMPOSE) $(PROFILE) logs -f $(ARGS)

# Idempotent: if the admin already exists it exits without touching the
# account, so it is safe to re-run and never resets a rotated password.
.PHONY: seed-admin
seed-admin: require-docker .env secrets
	@status=0; \
	$(COMPOSE) exec -T backend npm run seed:admin || status=$$?; \
	exit $$status

# ---------------------------------------------------------------------------
# Help
# ---------------------------------------------------------------------------
.PHONY: help
help:
	@echo "Usage: make <target> [args...]"
	@echo ""
	@echo "  up [dev|prod] [service...]    Start stack / services"
	@echo "  down [dev|prod] [service...]  Stop/remove stack or services"
	@echo "  seed [dev|prod]               Run seeder, then delete its container + image"
	@echo "  seed-admin [dev|prod]         Bootstrap the admin account (idempotent)"
	@echo "  secrets                       Prompt for missing secret files under ./secrets"
	@echo "  shell [dev|prod] [service...] Shell in service (default: backend)"
	@echo "  restart [dev|prod] [service...] Restart stack / services"
	@echo "  rebuild [dev|prod] [service...] Rebuild and recreate stack / services"
	@echo "  logs [dev|prod] [service...]  Tail logs (default: all)"
	@echo "  clean                         Stop dev + remove artifacts"
	@echo "  fclean                        Full purge"
	@echo ""
	@echo "Examples:"
	@echo "  make up                      Start dev stack"
	@echo "  make up prod                 Start prod (detached)"
	@echo "  make up backend              Start just backend"
	@echo "  make seed                    Run seeder (cleans up after itself)"
	@echo "  make up seeder               Same as make seed"
	@echo "  make seed-admin              Bootstrap the admin account (stack must be up)"
	@echo "  make secrets                 Prompt for any missing secret values"
	@echo "  make shell frontend          Shell into frontend"
	@echo "  make restart          		  Restart stack"
	@echo "  make restart backend         Restart dev backend"
	@echo "  make rebuild                 Rebuild and recreate dev stack"
	@echo "  make rebuild prod backend    Rebuild prod backend"
	@echo "  make logs seeder             Tail seeder"

# ---------------------------------------------------------------------------
# Cleanup
# ---------------------------------------------------------------------------
CLEAN_COMPOSE := $(DEV_COMPOSE) --profile seed

.PHONY: clean fclean
clean:
	$(CLEAN_COMPOSE) down -v 2>/dev/null || true
	$(PROD_COMPOSE) --profile seed down -v 2>/dev/null || true
	rm -rf $(DEV_ARTIFACTS)

fclean:
	$(CLEAN_COMPOSE) down -v --rmi all --remove-orphans 2>/dev/null || true
	$(PROD_COMPOSE) --profile seed down -v --rmi all --remove-orphans 2>/dev/null || true
	rm -rf $(DEV_ARTIFACTS)

# ---------------------------------------------------------------------------
# Prerequisites
# ---------------------------------------------------------------------------
.PHONY: require-docker
require-docker:
	@command -v docker >/dev/null 2>&1 || { echo "[ERROR] Docker CLI not found"; exit 1; }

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
