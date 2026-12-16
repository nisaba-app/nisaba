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
# Optional compose --env-file, set by the demo target (e.g. make down COMPOSE_ENV_FILE=.env.demo).
COMPOSE_ENV_FILE =

# Database backup/restore (see scripts/make/db-*.sh).
BACKUP_DIR = .database_backups
DB_SERVICE = database
BACKUP =

ARGS = ENV='$(ENV)' SECRETS='$(SECRETS)' INFISICAL_AUTH='$(INFISICAL_AUTH)' DETACH='$(DETACH)' COMPOSE_PROJECT_NAME='$(COMPOSE_PROJECT_NAME)' COMPOSE_ENV_FILE='$(COMPOSE_ENV_FILE)'

all: help

up: FORCE
	$(ARGS) DB_SERVICE='$(DB_SERVICE)' BACKUP_DIR='$(BACKUP_DIR)' sh scripts/make/compose.sh up $(SERVICE)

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

demo: FORCE
	$(ARGS) DB_SERVICE='$(DB_SERVICE)' BACKUP_DIR='$(BACKUP_DIR)' sh scripts/make/demo.sh up

demo-down: FORCE
	$(ARGS) sh scripts/make/demo.sh down

demo-clean: FORCE
	$(ARGS) sh scripts/make/demo.sh clean

clean: FORCE
	$(ARGS) sh scripts/make/clean.sh

fclean: FORCE
	$(ARGS) sh scripts/make/fclean.sh

backup: FORCE
	$(ARGS) DB_SERVICE='$(DB_SERVICE)' BACKUP_DIR='$(BACKUP_DIR)' sh scripts/make/db-backup.sh

restore: FORCE
	$(ARGS) DB_SERVICE='$(DB_SERVICE)' BACKUP_DIR='$(BACKUP_DIR)' sh scripts/make/db-restore.sh '$(BACKUP)'

restore-latest: FORCE
	$(ARGS) DB_SERVICE='$(DB_SERVICE)' BACKUP_DIR='$(BACKUP_DIR)' sh scripts/make/db-restore-latest.sh

backups: FORCE
	@ls -1 '$(BACKUP_DIR)'/*.sql 2>/dev/null || printf 'no backups in %s\n' '$(BACKUP_DIR)'

help: FORCE
	@printf '%s\n' \
		'Usage: make <target> [ENV=dev|prod] [SECRETS=infisical|env] [SERVICE="svc ..."]' \
		'' \
		'  up        build and start (restores the newest backup first)' \
		'  down      stop and remove containers (volumes kept)' \
		'  restart   restart services' \
		'  rebuild   rebuild and recreate services' \
		'  logs      follow logs' \
		'  shell     shell into a service (default: backend)' \
		'  env       create .env from .env.example if missing' \
		'  demo       launch production with example secrets and restore newest backup' \
		'  demo-down  stop the demo stack (keep demo volumes)' \
		'  demo-clean stop the demo stack and remove its volumes' \
		'  clean     stop selected env, remove its volumes and host artifacts' \
		'  fclean    deep cleanup: dev + prod stacks, images, all project volumes' \
		'  backup         write a timestamped SQL dump to $(BACKUP_DIR)' \
		'  backups        list available backups' \
		'  restore        clear restore from a backup: make restore BACKUP=<file.sql>' \
		'  restore-latest clear restore from the newest backup in $(BACKUP_DIR)' \
		'  help      show this message' \
		'' \
		'  ENV=prod uses docker-compose.yml only; ENV=dev also merges docker-compose.dev.yml.' \
		'  SECRETS=infisical injects via infisical run; SECRETS=env reads .env instead.' \
		'  INFISICAL_AUTH=auto|user|machine selects credentials (default: auto).' \
		'  Current: ENV=$(ENV) SECRETS=$(SECRETS) INFISICAL_AUTH=$(INFISICAL_AUTH) SERVICE=[$(SERVICE)]'

FORCE:
