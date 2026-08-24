# ----------------------------------------------------------------------------
# ft_transcendence — single command surface Docker workflow.
#
# Three dispatchers keep the surface tiny:
#
#   make app  [dev|prod|down|logs|shell]
#   make seed [up|prod|down|logs|shell]
#   make clean / make fclean
#
# Running directly on the host; the canonical flow is make app <verb>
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

# Disables messages when entering and leaving directories (--no-print-directory)
MAKEFLAGS += --no-print-directory

# ----------------------------------------------------------------------------
# Configuration
# ----------------------------------------------------------------------------
SERVICE      ?=

DEV_COMPOSE   := docker compose -f docker-compose.yml -f docker-compose.dev.yml
PROD_COMPOSE  := docker compose -f docker-compose.yml
SEED_DEV_COMPOSE  := docker compose -f docker-compose.yml -f docker-compose.dev.yml --profile seed
SEED_PROD_COMPOSE := docker compose -f docker-compose.yml --profile seed
DEV_ARTIFACTS := frontend/.next frontend/node_modules frontend/next-env.d.ts backend/node_modules

VERB := $(word 2, $(MAKECMDGOALS))

# ----------------------------------------------------------------------------
# Help
# ----------------------------------------------------------------------------
.PHONY: help
help:
	@echo "Usage: make <dispatcher> [verb]"
	@echo ""
	@echo "  app dev        Start the development stack"
	@echo "  app prod       Start the production stack (detached)"
	@echo "  app down       Stop the stack"
	@echo "  app logs       Tail logs (SERVICE=backend filters one service)"
	@echo "  app shell      Open a shell in a container (default: backend)"
	@echo ""
	@echo "  seed up        Start the seeder (dev overlay)"
	@echo "  seed prod      Start the seeder (prod, detached)"
	@echo "  seed down      Stop the seeder"
	@echo "  seed logs      Tail seeder logs"
	@echo "  seed shell     Open a shell in the seeder container"
	@echo ""
	@echo "  clean          Stop stack and remove local dev artifacts"
	@echo "  fclean         Full purge: teardown stacks, remove images, volumes, cache"

# ----------------------------------------------------------------------------
# app — containers
# ----------------------------------------------------------------------------
.PHONY: app
app: require-docker
	$(eval V := $(if $(VERB),$(VERB),dev))
	@case "$(V)" in \
	  dev)   $(DEV_COMPOSE) up --build ;; \
	  prod)  $(PROD_COMPOSE) up --build -d ;; \
	  down)  $(DEV_COMPOSE) down ;; \
	  logs)  $(DEV_COMPOSE) logs -f $(SERVICE) ;; \
	  shell) $(DEV_COMPOSE) exec -it $(or $(SERVICE),backend) sh -c "bash || sh" ;; \
	  *) echo "Usage: make app [dev|prod|down|logs|shell]"; exit 1 ;; \
	esac

# -----------------------------------------------------------------------------
# seed — seeder service dispatcher
# -----------------------------------------------------------------------------
.PHONY: require-seed-deps
require-seed-deps:
	@docker inspect -f '{{.State.Running}}' backend 2>/dev/null | grep -q 'true' || { echo "[ERROR] Dependency 'backend' is not running. Launch with 'make app dev/prod' first."; exit 1; }

.PHONY: seed
seed: require-docker require-seed-deps
	$(eval S := $(if $(VERB),$(VERB),up))
	@case "$(S)" in \
	  up)    $(SEED_DEV_COMPOSE) up --no-deps --build seeder ;; \
	  prod)  $(SEED_PROD_COMPOSE) up --no-deps --build -d seeder ;; \
	  down)  $(SEED_DEV_COMPOSE) down ;; \
	  logs)  $(SEED_DEV_COMPOSE) logs -f $(SERVICE) ;; \
	  shell) $(SEED_DEV_COMPOSE) exec -it $(or $(SERVICE),seeder) sh -c "bash || sh" ;; \
	  *) echo "Usage: make seed [up|prod|down|logs|shell]"; exit 1 ;; \
	esac

# ----------------------------------------------------------------------------
# Cleanup
# ----------------------------------------------------------------------------
.PHONY: clean fclean
clean:
	$(DEV_COMPOSE) down 2>/dev/null || true
	rm -rf $(DEV_ARTIFACTS)

fclean:
	$(DEV_COMPOSE) down -v --rmi all --remove-orphans 2>/dev/null || true
	$(PROD_COMPOSE) down -v --rmi all --remove-orphans 2>/dev/null || true
	rm -rf $(DEV_ARTIFACTS)
	docker system prune -a --volumes -f

# ----------------------------------------------------------------------------
# Prerequisites
# ----------------------------------------------------------------------------
# Docker CLI.
.PHONY: require-docker
require-docker:
	@command -v docker >/dev/null 2>&1 || { echo "[ERROR] Docker CLI is required but was not found in PATH"; exit 1; }

# .env is auto-created from the template when the stack is first started.
.env:
	@if [ ! -f .env ]; then \
		echo "[WARN] .env file not found. Creating from .env.example..."; \
		cp .env.example .env 2>/dev/null || touch .env; \
	fi
