# ft_transcendence — thin POSIX make interface over Docker Compose.
#
# Strict POSIX.1-2017: no .PHONY, no $(shell), no conditionals, no pattern
# rules, no :=/?=/+=. Non-file targets use a FORCE prerequisite instead.

.POSIX:

SHELL = /bin/sh

# Override on the command line, e.g.:
#   make up ENV=prod SERVICE="backend nginx" SECRETS=env
ENV = dev
SECRETS = infisical
INFISICAL_AUTH = auto
SERVICE =
DETACH =
COMPOSE_PROJECT_NAME = ft_transcendence

ARGS = ENV='$(ENV)' SECRETS='$(SECRETS)' INFISICAL_AUTH='$(INFISICAL_AUTH)' DETACH='$(DETACH)' COMPOSE_PROJECT_NAME='$(COMPOSE_PROJECT_NAME)'

all: help

up: FORCE
	$(ARGS) sh scripts/make/compose.sh up $(SERVICE)

seed: FORCE
	$(ARGS) sh scripts/make/compose.sh seed

down: FORCE
	$(ARGS) sh scripts/make/compose.sh down $(SERVICE)

restart: FORCE
	$(ARGS) sh scripts/make/compose.sh restart $(SERVICE)

rebuild: FORCE
	$(ARGS) sh scripts/make/compose.sh rebuild $(SERVICE)

logs: FORCE
	$(ARGS) sh scripts/make/compose.sh logs $(SERVICE)

shell: FORCE
	$(ARGS) sh scripts/make/compose.sh shell $(SERVICE)

env: FORCE
	$(ARGS) sh scripts/make/env.sh

clean: FORCE
	$(ARGS) sh scripts/make/clean.sh

fclean: FORCE
	$(ARGS) sh scripts/make/fclean.sh

help: FORCE
	@printf '%s\n' \
		'Usage: make <target> [ENV=dev|prod] [SECRETS=infisical|env] [SERVICE="svc ..."]' \
		'' \
		'  up        build and start (seeder is excluded)' \
		'  seed      run the seeder once, starting its dependencies as needed' \
		'  down      stop and remove containers (volumes kept)' \
		'  restart   restart services' \
		'  rebuild   rebuild and recreate services' \
		'  logs      follow logs' \
		'  shell     shell into a service (default: backend)' \
		'  env       create .env from .env.example if missing' \
		'  clean     stop selected env, remove its volumes and host artifacts' \
		'  fclean    deep cleanup: dev + prod stacks, images, all project volumes' \
		'  help      show this message' \
		'' \
		'  ENV=prod uses docker-compose.yml only; ENV=dev also merges docker-compose.dev.yml.' \
		'  SECRETS=infisical injects via infisical run; SECRETS=env reads .env instead.' \
		'  INFISICAL_AUTH=auto|user|machine selects credentials (default: auto).' \
		'  Current: ENV=$(ENV) SECRETS=$(SECRETS) INFISICAL_AUTH=$(INFISICAL_AUTH) SERVICE=[$(SERVICE)]'

FORCE:
