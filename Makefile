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

DEV_ARTIFACTS := frontend/.next frontend/node_modules frontend/next-env.d.ts backend/node_modules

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
ARGS      := $(filter-out up down shell logs clean fclean help .env dev prod restart rebuild,$(ALL_ARGS))
HAS_SEEDER := $(filter seeder,$(ARGS))
PROFILE    := $(if $(HAS_SEEDER),--profile seed,)
NO_DEPS    := $(if $(HAS_SEEDER),--no-deps,)

.PHONY: up
up: require-docker .env
	$(COMPOSE) $(PROFILE) up $(NO_DEPS) --build $(DETACH) $(ARGS)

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
	$(COMPOSE) $(PROFILE) up $(NO_DEPS) --build --force-recreate $(DETACH) $(ARGS)

.PHONY: logs
logs: require-docker
	$(COMPOSE) $(PROFILE) logs -f $(ARGS)

# ---------------------------------------------------------------------------
# Help
# ---------------------------------------------------------------------------
.PHONY: help
help:
	@echo "Usage: make <target> [args...]"
	@echo ""
	@echo "  up [dev|prod] [service...]    Start stack / services"
	@echo "  down [dev|prod] [service...]  Stop/remove stack or services"
	@echo "  shell [dev|prod] [service...] Shell in service (default: backend)"
	@echo "  restart [dev|prod] [service...] Restart stack or services"
	@echo "  rebuild [dev|prod] [service...] Rebuild and recreate stack or services"
	@echo "  logs [dev|prod] [service...]  Tail logs (default: all)"
	@echo "  clean                         Stop dev + remove artifacts"
	@echo "  fclean                        Full purge"
	@echo ""
	@echo "Examples:"
	@echo "  make up                      Start dev stack"
	@echo "  make up prod                 Start prod (detached)"
	@echo "  make up backend              Start just backend"
	@echo "  make up seeder               Start seeder (with seed profile)"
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
