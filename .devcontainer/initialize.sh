#!/usr/bin/env bash
# Write Infisical secrets into a marked root .env block for the devcontainer.
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"

marker_start="# >>> devcontainer: infisical secrets (generated)"
marker_end="# <<< devcontainer: infisical secrets (generated)"

if [ ! -f .env ]; then
  cp .env.example .env
fi
chmod 600 .env

base=$(mktemp)
filtered=$(mktemp)
backup=$(mktemp)
secrets=$(mktemp)
trap 'rm -f "$base" "$filtered" "$backup" "$secrets"' EXIT

cp .env "$backup"

# Keep everything outside the generated block, including local edits.
awk -v start="$marker_start" -v end="$marker_end" '
  $0 == start { skip = 1; next }
  $0 == end { skip = 0; next }
  !skip { print }
' .env >"$base"

if command -v infisical >/dev/null 2>&1 &&
  infisical export --env=dev --format=dotenv --silent >"$secrets" 2>/dev/null; then
  # Vault values are authoritative; drop duplicate keys from the base file.
  infisical_keys=$(grep -o '^[A-Za-z_][A-Za-z0-9_]*=' "$secrets" | tr -d '=')
  awk -v keys="$infisical_keys" '
    BEGIN {
      n = split(keys, list, "\n")
      for (i = 1; i <= n; i++) skip[list[i]] = 1
    }
    {
      key = $0
      sub(/=.*/, "", key)
      if (!(key in skip)) print
    }
  ' "$base" >"$filtered"

  # Put the block first so base lines can expand vault-defined ports.
  {
    printf '%s\n' "$marker_start"
    cat "$secrets"
    printf '%s\n' "$marker_end"
    cat "$filtered"
  } >.env
else
  # Keep the previous block when the vault is temporarily unavailable.
  cp "$backup" .env
  printf '%s\n' \
    "[devcontainer] could not refresh Infisical secrets; using existing .env values" >&2
fi
chmod 600 .env

# Validate against the real stack contract before VS Code hands it to Compose.
if ! docker compose -f docker-compose.yml -f docker-compose.dev.yml config -q; then
  printf '%s\n' \
    "[devcontainer] .env is not complete for the main stack." \
    "[devcontainer] Run 'infisical login' (or add the missing secret values to .env)," \
    "[devcontainer] then reopen the container." >&2
  exit 1
fi

https_port=$(grep '^APP_HTTPS_PORT=' .env | tail -n 1 | cut -d= -f2)
printf '[devcontainer] main stack ready (app: https://localhost:%s)\n' \
  "${https_port:-8443}"
