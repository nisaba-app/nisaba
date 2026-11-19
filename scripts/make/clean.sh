#!/bin/sh
# Stop the selected environment and remove its volumes and host artifacts.
set -eu

. ./scripts/make/lib.sh

validate_config

info "stopping $ENV stack and removing volumes"
sh scripts/make/run.sh down -v --remove-orphans
remove_host_artifacts
