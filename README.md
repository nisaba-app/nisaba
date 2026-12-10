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
- [Curated references](docs/references.md)
- [README assets and icon licenses](docs/assets/readme/attribution.md)

## Team Information

*For each team member mentioned at the top of the README.md, you must provide:*
- *Assigned role(s): PO, PM, Tech Lead, Developers, etc.*
- *Brief description of their responsibilities.*

```
Your team must assign the following roles (one person can have multiple roles if the team has 4 members):

- Product Owner (PO): Defines the product vision, prioritizes features, and ensures the project meets user needs.
  - Maintains the product backlog.
  - Makes decisions on features and priorities.
  - Validates completed work.
  - Communicates with stakeholders (evaluators, peers).

- Project Manager (PM) / Scrum Master: Facilitates team coordination and removes obstacles.
  - Organizes team meetings and planning sessions.
  - Tracks progress and deadlines.
  - Ensures team communication.
  - Manages risks and blockers.

- Technical Lead / Architect: Oversees technical decisions and architecture.
  - Defines technical architecture.
  - Makes technology stack decisions.
  - Ensures code quality and best practices.
  - Reviews critical code changes.

- Developers (all team members): Implement features and modules.
  - Write code for assigned features.
  - Participate in code reviews.
  - Test their implementations.
  - Document their work.
```

## Project Management

*How the team organized the work (task distribution, meetings, etc.). Tools used for project management (GitHub Issues, Trello, etc.). Communication channels used (Discord, Slack, etc.).*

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

## Features List

| Feature | Description | Contributor(s) |
|---|---|---|
| Public REST API | Session-secured, permission-controlled REST API with validated requests and typed responses for CRUD access to books, comments, ratings and followers | **aldiaz-u**, **danielji**, **dbarba-v**, **mparra-s** |
| Advanced search | Declarative, reusable PostgreSQL search engine for Drizzle ORM with whitelisted filtering, fuzzy matching (pg_trgm), relation subqueries, deterministic sorting, safe pagination, batched aggregates and hydrations | **mparra-s** |
| Database seed (Project Gutenberg, Wikipedia, imágenes…) | | **dbarba-v** |
| Authentication | User authentication powered by Better Auth: email and password sign-up, optional two-factor authentication, and social login with Google and 42 | **danielji**, **mparra-s** |
| Role-based authorization | Role-based access control with ownership checks: permissions are defined per resource and action, and enforced on the server so users can only modify their own content while admins can manage everything | **danielji** |
| User profile | User profile management: update name, email and password, upload an avatar, enable two-factor authentication, and review and terminate active sessions | **danielji** |
| Chat | One-to-one real-time messaging over WebSocket: saved history, read receipts, unread badges, notifications and online status | **aldiaz-u** |
| Comments | Threaded discussions where users can post comments and reply to other replies | **danielji**, **dbarba-v**, **mparra-s** |
| Nginx | Nginx reverse proxy as the single entry point, hardened with the ModSecurity web application firewall | **danielji**, **dbarba-v** |
| Secrets vault | | **dbarba-v** |
| Testing | | **dbarba-v** |
| GitHub Actions | | **dbarba-v** |
| GDPR | GDPR-ready: privacy by design with full user data control | **mparra-s** |
| Ratings | 1-5 star book ratings with an automatically calculated average per book | **danielji** |
| Followers | Instagram-style Follow / Following with clickable counters and lists; followed users appear first when starting a chat | **aldiaz-u** |
| Docker | Mencionar dev environment y esas cosas | **dbarba-v** |
| ... | ... |  |
| ... | ... |  |
| ... | ... |  |


## Chat and Followers

*Plain-language guide to what the **chat** and **followers** features actually do, based on the implementation rather than assumptions.*

Think of chat as a very simple WhatsApp and followers as Instagram or X: **chat** is for talking to one person in real time, and **followers** let you keep people close so you can message them easily. They are two separate features, but they meet in one place — the people you follow show up first when you start a new conversation.

### Chat

Chat is **one-to-one only**: no groups, public channels or rooms. Messages are saved in the database, so the full history is still there when you reopen a conversation.

#### The conversation inbox

The chat opens on a list of conversations. Each row shows the other person's **photo and name**, an **online dot** (green = connected, grey = disconnected), a **summary of the last message** (prefixed with `You:` when you sent it) and a **badge with the number of unread messages** (capped at `99`). A second badge at the top shows the **total unread messages** across all conversations, and the most recent conversation comes first.

You can reach it from the **messages button in the top bar**, whose badge shows `99+` when there are many unread messages. Inside the chat, the "new message" button (`✉️`/`+`) lives in the header.

#### Starting a new conversation

The "new message" dialog groups people into three sections:

| Group | Who is in it |
| --- | --- |
| Following | People you follow |
| Followers | People who follow you, but whom you don't follow yet |
| More users | Everyone else, found through the username search box |

Picking someone creates the conversation (or reopens the existing one). You can also use the **"Message"** button on that person's profile; if you are logged out, the login dialog appears. Two rules apply: you cannot message yourself, and talking to someone again always reuses the existing one-to-one conversation instead of creating a duplicate.

#### Sending messages

| Action | How |
| --- | --- |
| Send | Type in the box and press **Enter** or **Ctrl+Enter** |
| Line break | **Shift+Enter** |
| Empty message | Ignored — whitespace-only messages are not sent |

Messages are **text only** (minimum one character, not counting spaces at the ends). There are no attachments, no editing or deleting after sending, and no emoji picker, reactions or quotes — type emojis as plain text.

#### Real-time delivery

Chat uses a **WebSocket** at `/ws`, so messages appear instantly without refreshing. Only conversations you have open/subscribed to deliver messages: opening a chat subscribes you and leaving unsubscribes, and the server checks that you are a participant (`FORBIDDEN` otherwise). If the socket is unavailable, sending falls back to plain HTTP — same result, just slightly slower.

#### Read receipts and notifications

The `✓` / `✓✓` marks work like WhatsApp: one check means **sent**, two checks mean **seen**. Each conversation stores how far each participant has read; opening the chat (or returning to the tab) marks everything as read, and that position never moves backwards.

If a message arrives while you are not looking at that chat, a **toast notification** shows the sender's name and a shortened preview of the message. If you are already in the chat, it is simply marked as read, without bothering you.

#### Online status

On connect, the server sends a snapshot of all online users and then broadcasts `online: true` / `online: false` as people come and go. You stay online as long as at least one of your tabs is open. If the connection drops, the client reconnects automatically every 2 seconds. The green dot and the "Online/Offline" text on profiles are visible to others, but not on your own avatar.

#### Chat quick reference

| Want to… | Do this |
| --- | --- |
| Open the chat | Messages button in the top bar |
| Message someone new | `+` → Following, Followers or username search |
| Send a message | Enter or Ctrl+Enter |
| Add a line break | Shift+Enter |
| Check if they read it | `✓` sent, `✓✓` seen |
| See unread messages | Badges in the list and in the top bar |
| See who is online | Dot on avatar / "online" in the header |
| Edit, delete, attach files or create groups | **Not supported** |

### Followers

Following works like Instagram: it is free, needs no permission and anyone can do it. The wording is easy to mix up, so:

- **Followers** = who follows you (your audience).
- **Following** = who you follow (the people you are interested in).

Both numbers appear side by side on every profile.

#### The Follow / Following button

On another user's profile, the button reads **Follow** (you don't follow them yet) or **Following** (click to unfollow). It updates **instantly** with an optimistic update: if the request fails, the button reverts and an error appears, and the counters update the same way. You must be logged in (otherwise the login dialog appears) and you cannot follow yourself (the button is hidden on your own profile and the server rejects it). The button only appears on the profile page, not in search results or in chat.

The follower and following numbers are **clickable** and open the full list of users (name, photo and a link to their profile), with up to three little avatars next to each count. Duplicate follows are impossible: the database uses a unique key on the pair (follower, followed), so clicking Follow twice or unfollowing when you already don't follow does nothing, and the counts always come from the server.

#### Follow status and the chat connection

Visiting a profile asks "am I following this person?" to decide which label the button shows. This check also works for logged-out visitors (they simply follow nobody), so profiles look right for guests.

This is where the two features meet: the **New conversation** dialog loads your Following and Followers lists first, labelled accordingly, with the username search below. In short, following someone is the fastest way to keep them at hand for a future message.

#### What followers do not do

- No notification when someone follows you.
- No private accounts and no approval of who follows you.
- No user blocking and no feed of updates from people you follow.
- No special badge for mutual follows.

#### Followers quick reference

| Want to… | Do this |
| --- | --- |
| Follow someone | **Follow** button on their profile |
| Unfollow someone | **Following** button → back to Follow |
| See who follows you | Click the **followers** count |
| See who you follow | Click the **following** count |
| Follow while logged out | Not possible — the login dialog appears |
| Follow yourself | Not possible |
| Message someone you follow | Chat → `+` → Following |
| Get an alert when someone follows you | **Does not exist** |

### Cheat sheet

```text
CHAT
  ✔ One-to-one (no groups)
  ✔ Real-time messages, no refreshing
  ✔ History saved in the database
  ✔ ✓ sent → ✓✓ seen
  ✔ Unread badges + floating notifications
  ✔ Online/offline status
  ✘ Photos, files, editing, deleting, groups

FOLLOWERS
  ✔ Follow / Following (one click, instant update)
  ✔ Followers = follow you | Following = you follow
  ✔ Clickable counters with little avatars
  ✔ No duplicates, no self-following
  ✔ Your people appear first when starting a chat
  ✘ Notifications, private accounts, blocking, feed
```

<details>
<summary>Implementation map</summary>

**Chat**

- Backend WebSocket: `backend/src/modules/chat/chat.ws.ts`
- HTTP routes: `backend/src/modules/chat/chat.routes.ts`
- Conversations: `backend/src/modules/chat/conversation.repository.ts`
- Messages: `backend/src/modules/chat/messages.repository.ts`
- Tables: `conversations` and `messages` in `packages/shared/src/database/schema/`
- Frontend: `frontend/src/components/Chat/` (`ChatPanel`, `ChatDrawer`, `ConversationDrawer`, `CreateConversationDialog`)
- Events: `chat:subscribe`, `chat:unsubscribe`, `chat:send`, `chat:mark-read` (client) and `chat:message`, `chat:read`, `presence:*` (server)

**Followers**

- Backend: `backend/src/modules/followers/` (routes, controllers, repository)
- Table: `followers` in `packages/shared/src/database/schema/followers.ts` (primary key with both IDs)
- Frontend: `frontend/src/app/(app)/users/[id]/FollowSection.tsx`, `FollowStats.tsx`, `FollowButton.tsx`, `FollowListDialog.tsx`
- API helpers: `frontend/src/lib/fetch/followers.ts`
- Endpoints: `POST/DELETE /api/followers/:userId`, `GET /api/users/:userId/followers`, `GET /api/users/:userId/following`, `GET /api/users/:userId/follow-status`

</details>

## Modules

*List of all chosen modules (Major and Minor). Point calculation (Major = 2pts, Minor = 1pt). Justification for each module choice, especially for custom "Modules of choice". How each module was implemented. Which team member(s) worked on each module.*

#### Major modules (2 points)

| Module | Implementation | Contributor(s) |
|---|---|---|
| Use a framework for both the frontend and backend | Next.js (React) on the frontend and Express on the backend. Both are widely adopted, well documented and written in TypeScript, so the whole team works in one language and types are consistent across the stack | |
| Implement real-time features using WebSockets or similar technology | | **aldiaz-u** |
| Allow users to interact with other users | | **aldiaz-u** |
| Accessibility compliance (WCAG 2.1 AA) | Interface built on shadcn/ui components, which ship with ARIA attributes, keyboard navigation and focus management, giving us an accessible foundation instead of building it ourselves. | |
| Standard user management and authentication | Better Auth handles sign-up, login, server-side sessions and profile management. We chose it as a maintained, TypeScript-first solution rather than writing security-critical code ourselves. | **danielji** |
| Advanced permissions system | Better Auth's admin and access-control plugin, extended with our own per-resource, per-action permissions and ownership checks | **danielji** |
| *??? Implement WAF/ModSecurity (hardened) + HashiCorp Vault for secrets ???* | | **dbarba-v** |

#### Minor modules (1 point)
| Module | Implementation | Contributor(s) |
|---|---|---|
| Use an ORM for the database | Drizzle ORM with PostgreSQL. The schema is defined in TypeScript and queries are fully typed while staying close to SQL, so we keep control over what is executed. | **mparra-s** |
| Server-Side Rendering (SSR) for improved performance and SEO | Next.js SSR, plus `robots.txt` and `sitemap.xml`, so public pages are delivered with their content already rendered and are easy for search engines to crawl. | **danielji** |
| Custom-made design system with reusable components | React, Tailwind CSS and shadcn/ui. Components are copied into our codebase and styled with Tailwind, which gives us a consistent, fully customizable design system without being locked into a rigid library. | **mparra-s** |
| Implement advanced search functionality with filters, sorting, and pagination | A custom search engine built on PostgreSQL. Using the database's own querying capabilities avoids adding an extra service to the infrastructure. | **mparra-s** |
| Support for additional browsers | Tested on Firefox and Chrome | |
| Remote authentication with OAuth 2.0 | Login with Google and 42 through Better Auth | |
| Two-Factor Authentication | Better Auth's 2FA plugin, which is optional for users and integrates with the existing authentication flow instead of requiring a separate implementation. | **mparra-s** |
| GDPR compliance features | | **mparra-s** |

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
- Database design: full PostgreSQL schema with tables, relations, foreign keys, cascading deletes and Drizzle migrations.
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
