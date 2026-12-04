*This project has been created as part of the 42 curriculum by aldiaz-u, danielji, dbarba-v, and mparra-s*

<h1>
  Nisaba
</h1>

<p align="center">
  <img src="resources/readme/hero.png" alt="Nisaba hero banner" width="100%" />
</p>


<p align="center">
  <em>A social network where readers connect, discover books, share reviews, and join the conversation.</em>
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

*Relevant information about compilation, installation, and/or execution*

## Resources

*Classic references related to the topic (documentation, articles, tutorials, etc.), as well as a description of how AI was used —specifying for which tasks and which parts of the project.*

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
  <a href="resources/readme/schema@2x.webp">
    <img src="resources/readme/schema_callout.avif" alt="Database schema — open the full-size interactive map" width="100%" />
  </a>
</p>

## Features List

*Complete list of implemented features. Which team member(s) worked on each feature. Brief description of each feature’s functionality.*

## Modules

*List of all chosen modules (Major and Minor). Point calculation (Major = 2pts, Minor = 1pt). Justification for each module choice, especially for custom "Modules of choice". How each module was implemented. Which team member(s) worked on each module.*

#### Major modules (2 points)

- Use a framework for both the frontend and backend
- Implement real-time features using WebSockets or similar technology
- Allow users to interact with other users
- *??? Complete accessibility compliance (WCAG 2.1 AA) with screen reader support, keyboard navigation, and assistive technologies.???*
- Standard user management and authentication
- Advanced permissions system
- *??? Implement WAF/ModSecurity (hardened) + HashiCorp Vault for secrets ???*

#### Minor modules (1 point)

- Use an ORM for the database
- *??? A complete notification system for all creation, update, and deletion actions ???*
- Server-Side Rendering (SSR) for improved performance and SEO
- *??? Custom-made design system with reusable components, including a proper color palette, typography, and icons (minimum: 10 reusable components) ???*
- Implement advanced search functionality with filters, sorting, and pagination
- *??? Support for additional browsers ???*
- Implement remote authentication with OAuth 2.0 (Google, GitHub, 42, etc.)
- Implement a complete 2FA (Two-Factor Authentication) system for the users
- *??? GDPR compliance features ???*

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

#### <img src="resources/readme/lock.svg" width="22" height="22" alt="" /> Authentication & Authorization
- Set up Better Auth with email/password authentication.
- Added email verification and password reset flows.
- Implemented Google and 42 OAuth login.
- Built role-based access control with permissions and ownership checks.
- Integrated the admin plugin and session-validation middleware.
- Built auth UI for login, registration, and password reset.
- Added Zod auth schemas and improved 2FA forms.

#### <img src="resources/readme/database.svg" width="22" height="22" alt="" /> Backend & Data
- Built the initial Express + TypeScript backend structure.
- Set up Drizzle ORM, Zod validation, typed responses, and centralized error codes.
- Implemented Books and Agents APIs with validation, controllers, routes, filtering, sorting, and pagination.
- Implemented authenticated discussion creation.
- Added comment data handling, edit/delete flows, and hide flows.
- Delivered the ratings module end-to-end: schema, migration, repository, routes, controllers, and UI.
- Implemented avatar uploads with Multer and Sharp.
- Added unique avatar filenames and permission-aware deletion.
- Set up transactional email with Nodemailer and Better Auth.
- Created email verification and password reset templates, plus an Ethereal test transport.
- Added initial database tests for schema relations and cascade deletes.

#### <img src="resources/readme/layout-dashboard.svg" width="22" height="22" alt="" /> Frontend & UX
- Built the Next.js App Router foundation with TypeScript, Tailwind CSS, and shadcn/ui.
- Implemented the admin dashboard with user statistics and a paginated user table.
- Added admin create/edit flows, ban/unban dialogs, and delete dialogs.
- Built the account page with editable profile fields and an avatar dropzone.
- Added account email/password forms and a 2FA setup form.
- Built the discussion detail page and threaded comment UI.
- Added recursive replies, inline edit/delete, original-poster badges, load-more, and mobile layout.
- Wired book and user rating components to typed API helpers.
- Created reusable UI components: pagination, headings, date tooltips, error/loading states, avatars, and skeletons.
- Added custom hooks for shared frontend behavior.
- Implemented light/dark theme switching and a fixed-header layout.
- Improved accessibility and SEO with metadata, `robots.txt`, sitemap, and Suspense boundaries.

#### <img src="resources/readme/server.svg" width="22" height="22" alt="" /> Infrastructure & Delivery
- Built the initial NGINX container with TLS and HTTP-to-HTTPS redirect.
- Configured reverse proxy routing for the frontend, API, and WebSocket.
- Added NGINX serving for uploaded images.
- Wired Docker Compose environment variables for OAuth, mail, uploads, and build-time public values.
- Configured Prettier and ESLint.
- Added shared response types and error codes in `@ft/shared`.

<br />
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

#### <img src="resources/readme/server.svg" width="22" height="22" alt="" /> Infrastructure & Delivery
- Set up the npm workspace monorepo.
- Created multi-stage Docker builds.
- Built a hardened Docker Compose stack with PostgreSQL, isolated networks, secrets, healthchecks, and dev/prod overrides.
- Added Make/POSIX tooling for stack lifecycle management.
- Integrated Infisical for secret injection.
- Added PostgreSQL backup and restore tooling.
- Built GitHub Actions CI for formatting, typechecking, builds, tests, and full-stack smoke validation.

#### <img src="resources/readme/layout-dashboard.svg" width="22" height="22" alt="" /> Frontend & UX
- Built the app shell, responsive navigation, and auth/session integration.
- Implemented search and discovery for books, authors, and discussions.
- Added search filters, sorting, pagination, and URL-synced facets.
- Built book, author, and discussion detail pages.
- Added carousels, sticky headers, collaborators, favourites, and cached imagery.
- Organized account settings and refined admin and legal pages.
- Built the home hero, profiles, and chat UI.
- Created the design system with semantic tokens, a paper/ink palette, accessibility utilities, and self-hosted fonts.

#### <img src="resources/readme/shield.svg" width="22" height="22" alt="" /> Security & Edge
- Configured NGINX with ModSecurity and OWASP CRS.
- Added templated TLS, HTTP-to-HTTPS redirect, and tuned application exclusions.
- Hardened containers and centralized secret-first configuration.

#### <img src="resources/readme/database.svg" width="22" height="22" alt="" /> Backend & Data
- Defined the data model: entities, relations, foreign keys, cascading deletes, and search indexes.
- Created PostgreSQL migrations and shared schema/types in `@ft/shared`.
- Built repository layers for books, agents, users, discussions, and comments.
- Implemented the books and search service layer.
- Added Zod validation, authorization, soft deletion, and moderation across the API.
- Hardened auth and data handling with shared role/permission definitions.
- Added file-based auth secrets, allowed origins, seeding scripts, and ban/soft-delete triggers.
- Wrote Vitest + PGlite integration tests across backend modules.

#### <img src="resources/readme/flask-conical.svg" width="22" height="22" alt="" /> Quality & Documentation
- Set up the frontend Vitest harness and frontend format scripts.
- Fixed typecheck issues.
- Added GitHub templates and environment/CI documentation.
- Wrote module-level backend documentation.
