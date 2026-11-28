*This project has been created as part of the 42 curriculum by aldiaz-u, danielji, dbarba-v, and mparra-s*

# ft_transcendence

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

We favored technologies that at least part of the team already knew, that have large communities and good documentation, and that everyone could learn quickly. We use [**TypeScript**](https://www.typescriptlang.org/) across the whole project, so every member works in a single language on both frontend and backend.

### Backend

Our backend is written in [**TypeScript**](https://www.typescriptlang.org/) on [**Node.js**](https://nodejs.org/), using [**Express v5**](https://expressjs.com/) as the HTTP framework. [**Better Auth**](https://better-auth.com/) handles authentication, server-side sessions and roles, [**Drizzle ORM**](https://orm.drizzle.team/) manages database access, and [**Zod v4**](https://zod.dev/) validates incoming requests.

- Using TypeScript on both backend and frontend lets us share concepts, validation schemas and types, so any member can work on either side without switching languages.
- Static typing catches errors at compile time instead of at runtime, and combined with Zod validation and Drizzle's typed queries it keeps data consistent through every layer of the application.
- Express doesn't impose a heavy structure, which let us design our own architecture (routes → controllers → repositories) and keep each responsibility clearly separated.
- Authentication, validation and database access are covered by a mature and well-documented ecosystem.

### Database

Our data is stored in [**PostgreSQL**](https://www.postgresql.org/), running in its own container, and accessed from the backend through Drizzle ORM, which defines the schema in TypeScript and gives us fully typed queries that stay close to SQL.

- Transactions, foreign keys and constraints keep the data consistent, which matters for an application built around many related entities (users, books, agents, comments).
- Advanced data types such as `JSONB`, arrays and enums, along with powerful querying (full-text search, window functions, CTEs), give us room to add features without changing database system.
- It is open source, widely adopted and well documented, and it integrates smoothly with Drizzle and Better Auth.

### Frontend

Our frontend is built with [**Next.js**](https://nextjs.org/) on top of [**React**](https://react.dev/), styled with [**Tailwind CSS**](https://tailwindcss.com/) and uses [**shadcn/ui**](https://ui.shadcn.com/) for the interface components, [**React Hook Form**](https://react-hook-form.com/) with [**Zod**](https://zod.dev/) for typed form handling and validation, and [**Lucide**](https://lucide.dev/) for icons.

- React and Next.js are among the most widely used frontend technologies today [(source)](https://www.statista.com/statistics/1124699/worldwide-developer-survey-most-used-frameworks-web/) [(source)](https://www.wmtips.com/technologies/frontend-frameworks/), which means abundant documentation, tutorials, community answers and available libraries.
- Next.js gives us routing, layouts and a sensible project structure out of the box, so we didn't have to assemble these ourselves. It supports server-side rendering (SSR) as well as static generation. This improves perceived load times and makes pages easier for search engines to crawl and index, which helps SEO.
- Tailwind CSS works well with Next.js and React's component model, and it generates only the CSS actually used, which keeps bundles small.
- shadcn/ui provides accessible, well-designed components that we can fully customize.
- React Hook Form + Zod give us typed, declarative form validation, using the same validation library as the backend.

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
- Role-based authentication and authorization with Better Auth
- OAuth login with Google and 42
- Express middleware, schema validation and permission system
- Express response helpers and typed frontend fetch functions
- Image upload with Multer and Sharp
- Email sending with Nodemailer
- Auth forms
- Form validation with React Hook Form
- Zod schemas
- Custom reusable React components
- Admin dashboard
- User account page
- Discussion page with recursive replies
- Ratings system
- Theme selector
