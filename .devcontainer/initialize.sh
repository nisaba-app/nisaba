#!/usr/bin/env bash
# Creates .env if missing and checks that the secrets compose mounts exist.
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"

[ -f .env ] || cp .env.example .env

for name in postgres_password admin_password seed_api_key; do
  if [ ! -s "secrets/$name.sec" ]; then
    echo "[devcontainer] secrets/$name.sec is missing: run 'make secrets' first." >&2
    exit 1
  fi
done

# Compose mounts named volumes over these paths. Creating the mount points as
# the host user so that Docker/Podman doesn't create root-owned directories
mkdir -p node_modules \
  backend/node_modules \
  frontend/node_modules \
  packages/shared/node_modules \
  frontend/.next
