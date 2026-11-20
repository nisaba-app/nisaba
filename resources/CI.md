# Local CI validation with `act`

CI is defined once in `.github/workflows/checks.yml` (`workflow_call`). The only
remote trigger is `.github/workflows/ci.yml`, which calls that workflow for
pushes, PRs, merge groups, and manual runs.

Run the whole suite locally:

```sh
act push -W .github/workflows/ci.yml --rm
```

If ports 8080/8443 are already in use on your machine, override the published
ports:

```sh
act push -W .github/workflows/ci.yml --rm \
  --env APP_HTTP_PORT=18080 \
  --env APP_HTTPS_PORT=18443
```

Run one job at a time by invoking the reusable workflow directly:

```sh
act workflow_call -W .github/workflows/checks.yml -j static --rm
act workflow_call -W .github/workflows/checks.yml -j test --rm
act workflow_call -W .github/workflows/checks.yml -j stack-smoke --rm
```

Notes:

- `act -n` (dry run) currently panics while inspecting the Postgres service
  healthcheck. Use a real run or `--list` instead.
- `scripts/ci/env.sh` generates throwaway env values, host secret files, and a
  self-signed nginx certificate under `.ci/`. Nothing is committed or fetched
  from the secrets vault.
- `scripts/ci/smoke.sh` validates both compose file sets, boots the prod stack,
  probes `https://localhost:$APP_HTTPS_PORT/healthz` and `/`, then builds the
  dev overlay targets.
