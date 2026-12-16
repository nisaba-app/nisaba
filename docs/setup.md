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
