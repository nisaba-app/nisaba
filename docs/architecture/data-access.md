# Data access convention

This document defines how backend code reads and writes data. For migration workflow, see [Data migrations](./data-migrations.md).

## Canonical locations

- **Repositories:** `backend/src/modules/*/*.repository.ts`
- **Query objects:** `backend/src/database/queries/*.queries.ts` (canonical location for read models/search composition)

## Repositories

Repositories own **table CRUD and persistence transactions** for a single aggregate or table concern.

Repositories may:

- create, update, delete, and upsert rows;
- run persistence transactions for the aggregate they own;
- expose identity/unique-key lookups needed for write flows and resource/ownership checks (for example `getById`, `getByKey`, `findOrCreate`).

Repositories do **not** own cross-entity read-model composition, search/filter/sort/pagination, or response hydration for list/search endpoints.

## Query objects

Query objects own **read models**.

Query objects may:

- implement search, filtering, sorting, and pagination;
- compose cross-entity reads and hydration (for example via `search-engine.ts`, `hydrance.ts`, and `searchEntities`);
- shape data for list/detail read endpoints.

Query objects do **not** perform writes.

## Usage rule

- **Controllers/services use query objects** for list/search/read-model endpoints.
- **Controllers/services use repositories (and services)** for create/update/delete flows, transactional writes, and identity/ownership lookups required for authorization.

When an endpoint needs both, keep the responsibilities separated: write/identity checks go through the repository/service path; read-model composition goes through the query-object path. Do not duplicate cross-entity search/read-model logic in repositories.
