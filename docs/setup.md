# Setup and running

Run all commands from the repository root.

## Requirements

| Requirement | Needed for | Notes |
| --- | --- | --- |
| Docker Engine + Compose v2.20+ | All paths | Uses `include`, `--wait`, and `--wait-timeout` |
| `make` | All paths | GNU Make works |
| `openssl` | Demo, local TLS | Generates the self-signed certificate |
| Ports `8080`/`8443` | All paths | Override with `APP_HTTP_PORT`/`APP_HTTPS_PORT` |
| [Infisical CLI](https://infisical.com/docs/documentation/getting-started/introduction) | Project collaborators | Only needed for access to the internal vault |
| ARM host | All paths | Enable Docker `linux/amd64` emulation |
| [Git LFS](https://git-lfs.github.com) | Quick demo | Fetches the committed demo database backup (see [Demo backup](#demo-backup-git-lfs)); without it the demo starts with an empty database |

## Quick demo

No `.env`, secret values, TLS files, or Infisical setup is needed.

| Step | Command | Result |
| --- | --- | --- |
| Start | `make demo` | Production build, example secrets, isolated project, newest backup restored |
| Open | `https://localhost:8443` | Accept the self-signed certificate |
| Stop | `make demo-down` | Stops the demo and keeps its volumes |
| Remove data | `make demo-clean` | Stops the demo and removes its volumes |
| Busy ports | `APP_HTTP_PORT=18080 APP_HTTPS_PORT=18443 make demo` | Runs the demo on alternate ports |

The demo never touches your normal `.env` or database. Without a backup, the database starts empty.

Clone with Git LFS enabled (`git lfs install` before cloning, or `git lfs pull` after) so the demo backup is fetched; the restored data is the sanitized demo dump described under [Backups](#demo-backup-git-lfs). A local `backup_*.sql` with a newer timestamp takes precedence over the committed demo backup.

## Manual setup

Use **Local `.env`** unless you are a project collaborator with access to the shared Infisical vault.

| Step | Local `.env` (recommended) | Infisical (collaborators only) |
| --- | --- | --- |
| 1. Create config | `make env` | `make env` |
| 2. Add secrets | Fill in the commented secrets in `.env` | `infisical login`, then add the same secrets to `dev`/`prod` |
| 3. Start (dev) | `make up SECRETS=env` | `make up` |
| 4. Start (prod) | `ENV=prod make up SECRETS=env` | `ENV=prod make up` |
| 5. Background | Add `DETACH=1` to the start command | Add `DETACH=1` to the start command |
| 6. Open | `https://localhost:8443` | `https://localhost:8443` |

Collaborators using machine/CI auth can set `INFISICAL_TOKEN` or both `INFISICAL_UNIVERSAL_AUTH_CLIENT_ID` and `INFISICAL_UNIVERSAL_AUTH_CLIENT_SECRET`.

### Local self-signed certificate for `.env`

If you are using local `.env` secrets (not Infisical), generate a certificate and append it to `.env`:

```sh
mkdir -p secrets/tls
openssl req -x509 -newkey rsa:2048 -nodes -days 365 \
  -keyout secrets/tls/key.pem \
  -out secrets/tls/cert.pem \
  -subj '/CN=localhost' \
  -addext 'subjectAltName=DNS:localhost,IP:127.0.0.1'

{
  printf 'SSL_CERTIFICATE="'
  cat secrets/tls/cert.pem
  printf '"\n'
  printf 'SSL_CERTIFICATE_KEY="'
  cat secrets/tls/key.pem
  printf '"\n'
} >> .env
```

## Common commands

Pass the same `ENV` and `SECRETS` values used to start the stack.

| Command | Action |
| --- | --- |
| `make up` | Build and start (restores the newest backup first) |
| `make up DETACH=1` | Build and start in the background |
| `make logs SERVICE=backend` | Follow service logs |
| `make shell SERVICE=backend` | Open a shell in a service |
| `make down` | Stop services, keep volumes |
| `make rebuild` | Rebuild and recreate services |
| `make clean` | Stop and remove the selected environment's volumes |
| `make fclean` | Remove both stacks, images, and all project volumes |

## Backups

| Command | Action |
| --- | --- |
| `make backup` | Write a timestamped dump to `.database_backups/` |
| `make backups` | List available dumps |
| `make restore BACKUP=<file>` | Restore a specific dump (a bare filename is resolved in `.database_backups/`) |
| `make restore-latest` | Restore the newest dump |

Dumps live in `.database_backups/` (override: `BACKUP_DIR=<dir>`); `make backup` writes `backup_YYYYMMDD_HHMMSS.sql`.
Newest = greatest trailing `_YYYYMMDD_HHMMSS` stamp (any prefix, never mtime); other files ignored, ties to greatest filename.

`make up` restores the newest dump in `.database_backups/` before starting the
stack, then the backend migrates on top of the restored schema. With no dump in
that directory it starts normally. Restore replaces current data, so move
backups out of the directory when you want to keep a populated database.

Restore is destructive: stop the application services first and keep the `database` service running.

### Demo backup (Git LFS)

A sanitized demo database dump is committed so `make demo` starts populated on a fresh clone without any backup-producing step:

| Property | Value |
| --- | --- |
| File | `.database_backups/demo_YYYYMMDD_HHMMSS.sql` (the `demo_` prefix matches the exception in `.gitignore`; the timestamp suffix is required for `latest_backup` in `scripts/make/lib.sh` to select it) |
| Versioning | [Git LFS](https://git-lfs.github.com) via `.gitattributes` — only `demo_*.sql` files are tracked; every other dump stays local, ignored, and secret |
| Contents | Book catalog, seeded discussions/comments/ratings/follows, and demo users only |

The demo dump is **sanitized** before committing — it must never contain real accounts or live credentials:

- Users: only `@example.com` and `@test.local` addresses (the seeded demo accounts; the `@test.local` credential accounts keep the password from `backend/scripts/seed-users.ts`)
- Real users (and their `accounts` rows) removed
- `sessions`, `verifications`, and `two_factors` emptied (no live tokens or 2FA secrets)

To regenerate it from a local backup: restore the newest local dump into a disposable database, delete non-demo users and empty the three tables above, re-dump with `demo_<YYYYMMDD_HHMMSS>.sql` as filename, then verify no real addresses remain (for example `grep -c "42madrid.com" .database_backups/demo_*.sql` prints `0`) and test-restore the file into a scratch PostgreSQL 19 database before committing.

Maintainer flow (LFS objects upload with a normal push; each new dump version adds its size to LFS storage, so regenerate only when the demo data meaningfully changes):

```sh
git lfs install                                # once per clone/machine
git lfs track ".database_backups/demo_*.sql"   # already set in .gitattributes
git add .gitattributes .database_backups/demo_YYYYMMDD_HHMMSS.sql
git lfs ls-files                               # confirm the dump is LFS-tracked
git commit -m "chore(demo): refresh demo backup"
git push                                       # uploads the LFS object too
```

Consumers: after cloning, run `git lfs pull` to fetch the dump. Without Git LFS the file is a small pointer text; `latest_backup` skips pointer files, so the demo simply starts with an empty database instead of failing mid-restore.
