*This project has been created as part of the 42 curriculum by aldiaz-u, danielji, dbarba-v, and mparra-s*

<h1>
  Nisaba
</h1>

<p align="center">
  <img src="docs/assets/readme/hero.png" alt="Nisaba hero banner" width="100%" />
</p>


<p align="center">
  <em>A social network where readers connect, discover books, share reviews, and join the conversation.</em>
</p>

<p align="center">
  <a href="https://github.com/testingdb/ft_transcendence/actions/workflows/ci.yml"><img src="https://github.com/testingdb/ft_transcendence/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
</p>

<p align="center">
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white" alt="Next.js" /></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB" alt="React" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" /></a>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-5FA04E?logo=nodedotjs&logoColor=white" alt="Node.js" /></a>
  <br />
  <a href="https://expressjs.com/"><img src="https://img.shields.io/badge/Express-000000?logo=express&logoColor=white" alt="Express" /></a>
  <a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL" /></a>
  <a href="https://www.docker.com/"><img src="https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white" alt="Docker" /></a>
  <a href="https://nginx.org/"><img src="https://img.shields.io/badge/NGINX-009639?logo=nginx&logoColor=white" alt="NGINX" /></a>
  <a href="https://vitest.dev/"><img src="https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white" alt="Vitest" /></a>
</p>

<p align="center"><strong>Built by</strong></p>

<table align="center">
	<tr>
		<td align="center">
			<a href="https://github.com/Adiazufano">
				<img src="https://github.com/Adiazufano.png" width="80" style="border-radius:10%"><br/>
				<sub><b>Adiazufano</b></sub>
			</a>
		</td>
		<td align="center">
			<a href="https://github.com/djimenezweb">
				<img src="https://github.com/djimenezweb.png" width="80" style="border-radius:10%"><br/>
				<sub><b>djimenezweb</b></sub>
			</a>
		</td>
		<td align="center">
			<a href="https://github.com/Mparra-s">
				<img src="https://github.com/Mparra-s.png" width="80" style="border-radius:10%"><br/>
				<sub><b>Mparra-s</b></sub>
			</a>
		</td>
		<td align="center">
			<a href="https://github.com/d3bvstack">
				<img src="https://github.com/d3bvstack.png" width="80" style="border-radius:10%"><br/>
				<sub><b>d3bvstack</b></sub>
			</a>
		</td>
	</tr>
</table>

## Description

*Clearly presents the project, including its goal and a brief overview*

## Instructions

Run all commands from the repository root.

### Requirements

| Requirement | Needed for | Notes |
| --- | --- | --- |
| Docker Engine + Compose v2.20+ | All paths | Uses `include`, `--wait`, and `--wait-timeout` |
| `make` | All paths | GNU Make works |
| `openssl` | Demo, local TLS | Generates the self-signed certificate |
| Ports `8080`/`8443` | All paths | Override with `APP_HTTP_PORT`/`APP_HTTPS_PORT` |
| [Infisical CLI](https://infisical.com/docs/documentation/getting-started/introduction) | Project collaborators | Only needed for access to the internal vault |
| ARM host | All paths | Enable Docker `linux/amd64` emulation |

### Quick demo

No `.env`, secret values, TLS files, or Infisical setup is needed.

| Step | Command | Result |
| --- | --- | --- |
| Start | `make demo` | Production build, example secrets, isolated project, newest backup restored |
| Open | `https://localhost:8443` | Accept the self-signed certificate |
| Stop | `make down COMPOSE_PROJECT_NAME=ft_transcendence_demo SECRETS=env COMPOSE_ENV_FILE=.env.demo` | Stops the demo and keeps its volumes |
| Busy ports | `APP_HTTP_PORT=18080 APP_HTTPS_PORT=18443 make demo` | Runs the demo on alternate ports |

The demo never touches your normal `.env` or database. Without a backup, the database starts empty.

### Manual setup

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

<details>
<summary>Local self-signed certificate for <code>.env</code></summary>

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

</details>

### Common commands

Pass the same `ENV` and `SECRETS` values used to start the stack.

| Command | Action |
| --- | --- |
| `make up` | Build and start (dev, foreground) |
| `make up DETACH=1` | Build and start in the background |
| `make logs SERVICE=backend` | Follow service logs |
| `make shell SERVICE=backend` | Open a shell in a service |
| `make down` | Stop services, keep volumes |
| `make rebuild` | Rebuild and recreate services |
| `make clean` | Stop and remove the selected environment's volumes |
| `make fclean` | Remove both stacks, images, and all project volumes |

### Backups

| Command | Action |
| --- | --- |
| `make backup` | Write a timestamped dump to `database_backup/` |
| `make backups` | List available dumps |
| `make restore BACKUP=<file>` | Restore a specific dump |
| `make restore-latest` | Restore the newest dump |

Restore is destructive: stop the application services first and keep the `database` service running.

## Resources

*Classic references related to the topic (documentation, articles, tutorials, etc.), as well as a description of how AI was used —specifying for which tasks and which parts of the project.*

- [Curated references](docs/references.md)

## Documentation

- [42 README requirements](docs/requirements.md)
- [Local CI validation with `act`](docs/ci.md)
- [Data access convention](docs/architecture/data-access.md)
- [Data migrations](docs/architecture/data-migrations.md)
- [Chat and followers guide](docs/features/chat-and-followers.md)
- [Curated references](docs/references.md)
- [README assets and icon licenses](docs/assets/readme/attribution.md)

## Team Information

Everyone also acted as a developer.

| Member | Assigned role(s) | Responsibilities |
|---|---|---|
| **danielji** ([djimenezweb](https://github.com/djimenezweb)) | Technical Lead · Project Manager · Full-stack Developer | Technical leadership and code quality, delivery planning, tech stack recommendations; backend foundation, Better Auth/OAuth, RBAC, admin, ratings, comments, account, shared types |
| **mparra-s** ([mparra-s](https://github.com/mparra-s)) | Search Engine Architect · Backend Developer · Security & Compliance Engineer | Search engine, Drizzle query layer, indexes/migrations, 2FA, GDPR, design-system components |
| **aldiaz-u** ([Adiazufano](https://github.com/Adiazufano)) | Full-stack Developer · Real-time & Social Features · Data model co-author | WebSocket chat, followers, favourites, user profile, data model |
| **dbarba-v** ([d3bvstack](https://github.com/d3bvstack)) | Architect · Product Owner · DevOps & CI Lead · Data model co-author | Product scope and backlog, system architecture, Docker/Compose, CI, NGINX/WAF, secrets, data model and migrations, seeding, docs |

## Project Management

Planning and code review lived on GitHub, discussions were in-person and via Slack.

- [**GitHub Projects**](https://github.com/orgs/testingdb/projects/6/views/1) tracked the backlog and progress across the board.
- **GitHub Issues** captured every task, bug, and chore, using our issue templates.
- **Pull Requests** linked to their issue, reviewed by a teammate, and merged only once the CI pipeline passed — the `Checks` workflow (static analysis, tests against PostgreSQL, and a Compose smoke test).
- **Communication** was mostly in person, with **Slack** for day-to-day coordination, questions, and review requests.

## Technical Stack

We favored technologies that at least part of the team already knew, that have large communities and good documentation, and that everyone could learn quickly. [**TypeScript**](https://www.typescriptlang.org/) runs across the project, so every member works with a shared language on both frontend and backend.

### 1. Edge: NGINX and the WAF

All public traffic enters through [**NGINX**](https://nginx.org/), which terminates TLS, redirects HTTP to HTTPS, and applies [**ModSecurity**](https://modsecurity.org/) with the [**OWASP Core Rule Set**](https://owasp.org/www-project-modsecurity-core-rule-set/).

- `/ws` bypasses the WAF; targeted exclusions prevent false positives on text, search, uploads, and Next.js assets.
- NGINX is the only service exposed to the host; the others use private Docker networks, and secrets are mounted as files.
- The container runs as `101:101`, drops all capabilities, and enables `no-new-privileges`.
- [**Docker Compose**](https://docs.docker.com/compose/) wires the services together; the Makefile wraps common commands.

| Path | Destination |
| --- | --- |
| `/` | Next.js frontend |
| `/api`, `/api/` | Express backend |
| `/ws` | Express backend (WebSocket, 1-hour timeout, WAF off) |
| `/images/...` | NGINX, from the read-only public volume |
| `/healthz` | NGINX (`200 OK`) |
| HTTP | `301` redirect to HTTPS |

### 2. Frontend: Next.js renders and fetches

Our frontend is built with [**Next.js**](https://nextjs.org/) on top of [**React**](https://react.dev/), styled with [**Tailwind CSS**](https://tailwindcss.com/), and uses [**shadcn/ui**](https://ui.shadcn.com/) on [**Base UI**](https://base-ui.com/) primitives, [**React Hook Form**](https://react-hook-form.com/) with [**Zod**](https://zod.dev/) for typed forms, and [**Lucide**](https://lucide.dev/) for icons.

- The App Router renders with React Server Components; server-side fetches put data in the first HTML.
- Server code calls Express directly over `BACKEND_CONTAINER_URL`; browser code uses relative URLs through NGINX.
- Next.js provides routing, layouts, SSR, and SEO metadata.
- Tailwind emits only the CSS in use; shadcn/ui gives accessible components we can customize.
- React Hook Form and Zod keep forms typed and share validation with the backend.

### 3. Backend: Express, auth, and the module pipeline

Our backend is written in TypeScript on [**Node.js**](https://nodejs.org/), using [**Express 5**](https://expressjs.com/). [**Better Auth**](https://better-auth.com/) handles authentication, sessions, and roles; [**Drizzle ORM**](https://orm.drizzle.team/) handles database access; and [**Zod**](https://zod.dev/) validates requests.

- Middleware runs CORS, health checks, logging, Better Auth, JSON parsing, routes, then the error handler.
- Better Auth provides email/password, Google and 42 OAuth, email verification, password reset, and TOTP 2FA.
- `isAuthorized` checks role permissions and ownership; `adminOnly` guards admin routes.
- Modules follow routes → controllers → repositories, with services for multi-repository transactions.
- Zod validates input, responses use a uniform `{ success, data, meta, error }` envelope, and Multer, Sharp, and Nodemailer cover uploads and email.

### 4. Database: Drizzle ORM and PostgreSQL

Our data is stored in [**PostgreSQL**](https://www.postgresql.org/), running in its own container, and accessed through [**Drizzle ORM**](https://orm.drizzle.team/), which defines the schema in TypeScript and gives us typed queries close to SQL.

- The schema lives in `@ft/shared/schema`; type-only imports keep Drizzle out of the browser bundle.
- Search combines filters, sorting, pagination, and [`pg_trgm`](https://www.postgresql.org/docs/current/pgtrgm.html) fuzzy matching over titles and agent names.
- PostgreSQL enforces relationships with foreign keys and keeps multi-table writes consistent with transactions.
- Arrays cover aliases and external URLs; the database is open source, well documented, and integrates with Drizzle and Better Auth.

### 5. Real-time: WebSocket

Chat upgrades to a WebSocket at `/ws` in the same Node.js process as the API, so both share sessions, validation, and database code.

- NGINX bypasses the WAF for `/ws` and keeps the connection open for up to an hour.
- The backend validates the Better Auth session during the upgrade and rejects unauthenticated sockets.
- Zod-validated events are persisted and broadcast to both participants; presence comes from the open sockets.

### 6. Images: the edge shortcut

Book covers and author portraits are downloaded on first request, converted to JPEG with Sharp, and written to the shared public volume.

- The API redirects to `/images/...`; NGINX serves covers and portraits with a one-year immutable cache.
- Repeat requests never touch Express, and after the first fetch, page loads no longer wait on a third-party image host.

## Database Schema

<p align="center">
  <a href="docs/assets/readme/schema@2x.webp">
    <img src="docs/assets/readme/schema_callout.avif" alt="Database schema — open the full-size interactive map" width="100%" />
  </a>
</p>

## Features List

*Complete list of implemented features. Which team member(s) worked on each feature. Brief description of each feature’s functionality.*

| Feature | Description | Contributor(s) |
|---|---|---|
| Public REST API | Session-secured, permission-controlled REST API with validated requests and typed responses for CRUD access to books, comments, ratings and followers | **aldiaz-u**, **danielji**, **dbarba-v**, **mparra-s** |
| Advanced search | Declarative, reusable PostgreSQL search engine for Drizzle ORM with whitelisted filtering, fuzzy matching (pg_trgm), relation subqueries, deterministic sorting, safe pagination, batched aggregates and hydrations | **mparra-s** |
| Database seed (Project Gutenberg, Wikipedia, imágenes…) | Seeds the catalog from Project Gutenberg data, enriches records with Wikipedia metadata, and downloads book covers and author portraits for local serving | **dbarba-v** |
| Authentication | User authentication powered by Better Auth: email and password sign-up, optional two-factor authentication, and social login with Google and 42 | **danielji**, **mparra-s** |
| Role-based authorization | Role-based access control with ownership checks: permissions are defined per resource and action, and enforced on the server so users can only modify their own content while admins can manage everything | **danielji** |
| User profile | User profile management: update name, email and password, upload an avatar, enable two-factor authentication, and review and terminate active sessions | **danielji** |
| Admin dashboard | Admin-only dashboard for user management: view stats and paginated users, create/edit accounts, and ban/unban or delete users | **danielji** |
| Chat | One-to-one real-time messaging over WebSocket (`/ws`): persistent conversation inbox and history, read receipts (`✓`/`✓✓`), unread badges, online presence, toast notifications, and HTTP fallback when the socket is unavailable | **aldiaz-u** |
| Comments | Threaded discussions where users can post comments and reply to other replies | **danielji**, **dbarba-v**, **mparra-s** |
| Nginx | Nginx reverse proxy as the single entry point, hardened with the ModSecurity web application firewall | **danielji**, **dbarba-v** |
| Secrets vault | Centralized secret management with Infisical injection and file-based runtime secrets, plus a local `.env` fallback for manual setups | **dbarba-v** |
| Testing | Automated coverage with Vitest, including backend integration tests on PGlite and frontend tests, plus full-stack smoke validation | **dbarba-v** |
| GitHub Actions | CI workflows that run formatting, type checks, builds, tests, and a full-stack Docker Compose smoke test on pull requests | **dbarba-v** |
| GDPR | GDPR-ready: privacy by design with full user data control | **mparra-s** |
| Ratings | 1-5 star book ratings with an automatically calculated average per book | **danielji** |
| Favourites | Save/unsave books to a personal favourites list, with favourite state shown on book/search views and a user favourites listing | **aldiaz-u**, **dbarba-v** |
| Followers | Instagram-style follow system: follow/unfollow with optimistic updates, clickable follower/following counters and lists, follow-status checks, and followed users prioritized when starting a new chat | **aldiaz-u** |
| Docker | Containerized dev/prod environments with Docker Compose, multi-stage builds, isolated networks, health checks, and hardened service defaults | **dbarba-v** |


## Modules

*List of all chosen modules (Major and Minor). Point calculation (Major = 2pts, Minor = 1pt). Justification for each module choice, especially for custom "Modules of choice". How each module was implemented. Which team member(s) worked on each module.*

#### Major modules (2 points)

| Module | Implementation | Contributor(s) |
|---|---|---|
| Implement real-time features using WebSockets or similar technology | WebSocket endpoint at `/ws` in the same Node.js process as the API for real-time chat: authenticated upgrades, persisted messages, read receipts, presence, and live updates. | **aldiaz-u** |
| Allow users to interact with other users | Social features built around user profiles: followers/following, favourites, comments/replies, and one-to-one chat. | **All** |
| Accessibility compliance (WCAG 2.1 AA) | Interface built on accessible UI primitives (shadcn/ui/Base UI patterns), semantic markup, keyboard/focus handling, ARIA labels, and theme/contrast tokens. | **danielji**, **dbarba-v** |
| Standard user management and authentication | Better Auth handles sign-up, login, server-side sessions, profile management, email verification, and password reset. | **danielji** |
| Advanced permissions system | Better Auth admin/access-control plugin extended with per-resource, per-action permissions and ownership checks enforced on the server. | **danielji**, **dbarba-v** |

#### Minor modules (1 point)
| Module | Implementation | Contributor(s) |
|---|---|---|
| Use a framework for the frontend | Next.js (React). Widely adopted, well documented, and written in TypeScript, so the whole team works in one language and types are consistent across the stack. | **All** |
| Use a framework for the backend | Express on Node.js. Widely adopted, well documented, and written in TypeScript, so the whole team works in one language and types are consistent across the stack. | **All** |
| Use an ORM for the database | Drizzle ORM with PostgreSQL. The schema is defined in TypeScript and queries are fully typed while staying close to SQL, so we keep control over what is executed. | **mparra-s**, **dbarba-v** |
| Server-Side Rendering (SSR) for improved performance and SEO | Next.js SSR, plus page metadata, `robots.txt`, and `sitemap.xml`, so public pages are delivered with rendered content and are easy for search engines to crawl. | **danielji** |
| Custom-made design system with reusable components | React, Tailwind CSS and shadcn/ui. Components live in our codebase and are styled with Tailwind/semantic tokens for a consistent, customizable design system. | **mparra-s**, **dbarba-v** |
| Implement advanced search functionality with filters, sorting, and pagination | A custom PostgreSQL search engine with whitelisted filters, fuzzy matching, sorting, and safe pagination, exposed through reusable search UI. | **mparra-s**, **dbarba-v** |
| Support for additional browsers | Tested on Firefox and Chrome. | **All** |
| Remote authentication with OAuth 2.0 | Login with Google and 42 through Better Auth. | **danielji** |
| Two-Factor Authentication | Better Auth's 2FA plugin (TOTP + backup codes), optional for users and integrated into the existing authentication flow. | **mparra-s** |
| GDPR compliance features | Privacy/data-protection pages and user data controls for account management. | **mparra-s** |

#### Modules of choice

| Module | Implementation | Contributor(s) |
|---|---|---|
| Implement WAF/ModSecurity (hardened) | NGINX reverse proxy hardened with ModSecurity and the OWASP Core Rule Set, with tuned exclusions for application traffic. | **dbarba-v** |
| CI pipeline | GitHub Actions workflows run formatting, type checks, builds, tests, and a full-stack Docker Compose smoke test on pull requests. | **dbarba-v** |

## Individual Contributions

<table>
	<tr>
		<td width="72" valign="middle">
			<a href="https://github.com/djimenezweb">
				<img src="https://github.com/djimenezweb.png" width="64" height="64" alt="djimenezweb" style="border-radius:50%" />
			</a>
		</td>
		<td valign="middle">
			<strong>danielji</strong><br />
			<a href="https://github.com/djimenezweb">djimenezweb</a>
		</td>
	</tr>
</table>

#### <img src="docs/assets/readme/lock.svg" width="22" height="22" alt="" /> Authentication & Authorization
- Better Auth core: email/password login, email verification, password reset.
- OAuth: Google and 42 providers.
- Access control: roles, permissions, ownership checks, admin plugin, session-validation middleware.
- Auth frontend and validation: login, registration, and password reset forms; Zod schemas; 2FA forms.

#### <img src="docs/assets/readme/database.svg" width="22" height="22" alt="" /> Backend & Data
- Backend foundation: Express + TypeScript structure, Drizzle ORM setup, Zod validation, typed responses, centralized error codes.
- Books and Agents APIs: routes, controllers, validation, filtering, sorting, pagination.
- Discussions and comments: authenticated discussion creation, comment handling, edit/delete and hide flows.
- Ratings module: schema, migration, repository, routes, controllers, and UI.
- Uploads: avatar handling with Multer and Sharp, unique filenames, permission-aware deletion.
- Email: Nodemailer with Better Auth, verification and password reset templates, Ethereal test transport.
- Database tests: schema relations and cascade deletes.

#### <img src="docs/assets/readme/layout-dashboard.svg" width="22" height="22" alt="" /> Frontend & UX
- App Router foundation: Next.js, TypeScript, Tailwind CSS, shadcn/ui.
- Admin dashboard: user statistics, paginated user table, create/edit flows, ban/unban and delete dialogs.
- Account page: editable profile fields, avatar dropzone, email/password forms, 2FA setup form.
- Discussions: detail page, threaded comments with recursive replies, inline edit/delete, original-poster badges, load-more, mobile layout.
- Ratings: book and user rating components wired to typed API helpers.
- Shared UI: pagination, headings, date tooltips, error/loading states, avatars, skeletons; custom hooks.
- Layout and theme: light/dark switching, fixed header.
- Accessibility and SEO: metadata, `robots.txt`, sitemap, Suspense boundaries.

#### <img src="docs/assets/readme/server.svg" width="22" height="22" alt="" /> Infrastructure & Delivery
- NGINX: initial container with TLS, HTTP-to-HTTPS redirect, reverse proxy for frontend/API/WebSocket, image serving.
- Docker Compose: environment wiring for OAuth, mail, uploads, build-time public values.
- Tooling: Prettier and ESLint configuration.
- Shared code: response types and error codes in `@ft/shared`.

#### <img src="docs/assets/readme/flask-conical.svg" width="22" height="22" alt="" /> Technical Input
- Contributed technical stack recommendations during project planning.
- Advised on project technology choices.

<br />

<table>
	<tr>
		<td width="72" valign="middle">
			<a href="https://github.com/mparra-s">
				<img src="https://github.com/mparra-s.png" width="64" height="64" alt="mparra-s" style="border-radius:50%" />
			</a>
		</td>
		<td valign="middle">
			<strong>mparra-s</strong><br />
			<a href="https://github.com/mparra-s">mparra-s</a>
		</td>
	</tr>
</table>

#### <img src="docs/assets/readme/database.svg" width="22" height="22" alt="" /> Backend & Data
- Database implementation: PostgreSQL tables, relations, foreign keys, cascading deletes and Drizzle migrations.
- Books model: array columns (alternative titles), denormalized counters (views, downloads, ratings), timezone-aware timestamps and a language index.
- Search indexes: GIN trigram index (`pg_trgm`, `gin_trgm_ops`) on book titles to support fuzzy search.
- Generic search engine: declarative `EntityDefinition` per entity and a single `searchEntities` entry point; whitelisted filters, engine-chosen operators, multi-hop relation subqueries, fuzzy matching with relevance ordering, deterministic sorting and safe pagination.
- Query layer and hydrations: Drizzle queries behind the search engine, batched relation loading and per-page aggregate counts, avoiding N+1 queries.

#### <img src="docs/assets/readme/lock.svg" width="22" height="22" alt="" /> Authentication & Authorization
- Two-factor authentication (2FA): Better Auth `twoFactor` plugin with TOTP (6 digits, 30 s) and one-time backup codes.
- 2FA persistence: `two_factors` table (encrypted secret and backup codes, failed-attempt counter, lockout timestamp) and `two_factor_enabled` flag, with a manual migration.
- 2FA flows: enable with password, QR setup and first-code confirmation, disable, login verification page with automatic redirect, and credentials-only activation (OAuth users skip it).

#### <img src="docs/assets/readme/layout-dashboard.svg" width="22" height="22" alt="" /> Frontend & UX
- Discussions: page and components for discussions and their comments.
- Advanced search: search component in the navigation bar.
- 2FA UI: settings component in the profile page (QR via `qrcode.react`, backup codes) and `/two-factor` verification page.

#### <img src="docs/assets/readme/shield.svg" width="22" height="22" alt="" /> Legal & Compliance
- GDPR: privacy and data-protection pages.

<br />

<table>
	<tr>
		<td width="72" valign="middle">
			<a href="https://github.com/Adiazufano">
				<img src="https://github.com/Adiazufano.png" width="64" height="64" alt="Adiazufano" style="border-radius:50%" />
			</a>
		</td>
		<td valign="middle">
			<strong>aldiaz-u</strong><br />
			<a href="https://github.com/Adiazufano">Adiazufano</a>
		</td>
	</tr>
</table>

#### <img src="docs/assets/readme/server.svg" width="22" height="22" alt="" /> Real-time & Backend
- Chat backend: WebSocket `/ws` endpoint with authenticated upgrades, persisted conversations and messages, read receipts, unread message counts, and online presence.
- Social APIs: followers/following endpoints (follow/unfollow, status checks, lists) and favourites endpoints (save/unsave, per-user favourites listing).
- Data model contributions: co-authored the data model and contributed followers/favourites schema and migration work integrated into the shared PostgreSQL/Drizzle model.

#### <img src="docs/assets/readme/layout-dashboard.svg" width="22" height="22" alt="" /> Frontend & UX
- Chat UI: conversation inbox, message components, unread badges, online indicators, notifications, and new-conversation flow.
- User profile: profile view enhancements with avatar/user details, favourites, and discussions sections.
- Social UI: favourite button/state on book views and follower/following counters, lists, and follow actions.

#### <img src="docs/assets/readme/flask-conical.svg" width="22" height="22" alt="" /> Technical Input
- Contributed technical recommendations during feature planning and implementation.
- Advised on real-time chat and social interaction design.
- Helped shape data-model decisions for chat, followers, and favourites.

<br />

<table>
	<tr>
		<td width="72" valign="middle">
			<a href="https://github.com/d3bvstack">
				<img src="https://github.com/d3bvstack.png" width="64" height="64" alt="d3bvstack" style="border-radius:50%" />
			</a>
		</td>
		<td valign="middle">
			<strong>dbarba-v</strong><br />
			<a href="https://github.com/d3bvstack">d3bvstack</a>
		</td>
	</tr>
</table>

#### <img src="docs/assets/readme/server.svg" width="22" height="22" alt="" /> Infrastructure & Delivery
- Monorepo: npm workspaces.
- Docker: multi-stage builds; hardened Compose stack with PostgreSQL, isolated networks, secrets, healthchecks, dev/prod overrides.
- Operations tooling: Make/POSIX stack lifecycle, Infisical secret injection, PostgreSQL backup and restore.
- CI: GitHub Actions for formatting, typechecking, builds, tests, full-stack smoke validation.

#### <img src="docs/assets/readme/layout-dashboard.svg" width="22" height="22" alt="" /> Frontend & UX
- App shell: responsive navigation, auth/session integration.
- Search and discovery: books, authors, discussions; filters, sorting, pagination, URL-synced facets.
- Detail pages: books, authors, discussions; carousels, sticky headers, collaborators, favourites, cached imagery.
- Account settings, admin pages, legal pages.
- Home hero, profiles, chat UI.
- Design system: semantic tokens, paper/ink palette, accessibility utilities, self-hosted fonts.

#### <img src="docs/assets/readme/shield.svg" width="22" height="22" alt="" /> Security & Edge
- NGINX: ModSecurity + OWASP CRS, templated TLS, HTTP-to-HTTPS redirect, tuned application exclusions.
- Hardening: container settings and centralized secret-first configuration.

#### <img src="docs/assets/readme/database.svg" width="22" height="22" alt="" /> Backend & Data
- Data model: entities, relations, foreign keys, cascading deletes, search indexes.
- Schema and migrations: PostgreSQL migrations, shared schema/types in `@ft/shared`.
- Repositories: books, agents, users, discussions, comments.
- Services: books and search layer.
- API-wide concerns: Zod validation, authorization, soft deletion, moderation, shared role/permission definitions.
- Auth and data plumbing: file-based auth secrets, allowed origins, seeding scripts, ban and soft-delete triggers.
- Testing: Vitest + PGlite integration tests across backend modules.

#### <img src="docs/assets/readme/flask-conical.svg" width="22" height="22" alt="" /> Quality & Documentation
- Frontend Vitest harness and format scripts.
- Typecheck fixes.
- GitHub templates, environment/CI documentation, module-level backend documentation.
