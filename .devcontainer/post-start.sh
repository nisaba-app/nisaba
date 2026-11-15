#!/usr/bin/env bash
# Runs on every devcontainer start (devcontainer.json -> postStartCommand).
# Applies migrations, then starts the backend and frontend dev servers in the
# background, skipping any that are already running.
set -euo pipefail

cd /workspace

npm run migrate --workspace @ft/backend

if ! pgrep -f 'tsx watch' >/dev/null; then
  setsid npm run dev >/tmp/backend.log 2>&1 </dev/null &
fi

if ! pgrep -f 'next dev' >/dev/null; then
  setsid npm run dev:frontend >/tmp/frontend.log 2>&1 </dev/null &
fi

echo "[devcontainer] frontend :3000, backend :3001 (logs in /tmp)"
