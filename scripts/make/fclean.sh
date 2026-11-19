#!/bin/sh
# Deep cleanup: teardown dev and prod, their images and all project volumes.
set -eu

. ./scripts/make/lib.sh

validate_config

status=0

for env_name in dev prod; do
	info "tearing down $env_name stack (volumes and images)"
	if ENV="$env_name" sh scripts/make/run.sh down -v --rmi all --remove-orphans; then
		continue
	fi
	# Images can be shared with another project; retry without removing them.
	info "$env_name teardown with image removal failed; retrying without it"
	ENV="$env_name" sh scripts/make/run.sh down -v --remove-orphans || status=1
done

remove_project_volumes
remove_host_artifacts

exit "$status"
