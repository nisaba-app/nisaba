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

*Visual representation or description of the database structure. Tables/collections and their relationships. Key fields and data types.*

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

*Detailed breakdown of what each team member contributed. Specific features, modules, or components implemented by each person. Any challenges faced and how they were overcome.*

### danielji

#### <img src="resources/readme/lock.svg" width="22" height="22" alt="" /> Authentication & Authorization
- Role-based authentication and authorization with Better Auth
- OAuth login with Google and 42

#### <img src="resources/readme/database.svg" width="22" height="22" alt="" /> Backend & Data
- Express middleware, schema validation, and permission system
- Express response helpers and typed frontend fetch functions
- Image upload with Multer and Sharp
- Email sending with Nodemailer
- Zod schemas

#### <img src="resources/readme/layout-dashboard.svg" width="22" height="22" alt="" /> Frontend & UX
- Auth forms and React Hook Form validation
- Custom reusable React components
- Admin dashboard
- User account page
- Discussion page with recursive replies
- Ratings system
- Theme selector

### dbarba-v

#### <img src="resources/readme/server.svg" width="22" height="22" alt="" /> Infrastructure & Delivery
- Monorepo workspace, multi-stage Docker builds, and a hardened Compose stack with PostgreSQL, isolated networks, secrets, healthchecks, and dev/prod overrides
- Make/POSIX + Infisical tooling for stack lifecycle, PostgreSQL backup/restore, and secret injection
- GitHub Actions CI for formatting, typechecking, builds, tests, and full-stack smoke validation

#### <img src="resources/readme/layout-dashboard.svg" width="22" height="22" alt="" /> Frontend & UX
- App shell, responsive navigation, auth flows, search and discovery, account settings, and admin/legal pages
- Books, authors, and discussions: detail pages, carousels, sticky headers, collaborators, favourites, and cached imagery
- Home hero, profiles, chat, and a design system with semantic tokens, a paper/ink palette, accessibility utilities, and self-hosted fonts

#### <img src="resources/readme/shield.svg" width="22" height="22" alt="" /> Security & Edge
- NGINX + ModSecurity/OWASP CRS with templated TLS, HTTP-to-HTTPS, and tuned application exclusions
- Hardened containers and centralized, secret-first configuration

#### <img src="resources/readme/database.svg" width="22" height="22" alt="" /> Backend & Data
- PostgreSQL + Drizzle migrations, and shared types via `@ft/shared`
- Books, agents, users, discussions, and comments modules with repositories, services, Zod validation, authorization, pagination, soft deletion, and moderation
- Better Auth with role-based access, seeding scripts, and ban/soft-delete triggers, covered by Vitest + PGlite tests

#### <img src="resources/readme/flask-conical.svg" width="22" height="22" alt="" /> Quality & Documentation
- Frontend Vitest, Prettier/ESLint, typecheck fixes, GitHub templates, environment/CI docs, and module-level backend documentation
