// -----------------------------------------------------------------------------
// Database Client
//
// Singleton Drizzle ORM instance shared across the application. The underlying
// driver is selected at startup from the environment, so callers never deal
// with connection details directly, they just import `db`.
//
// Driver selection (via DB_DRIVER):
//   - "pglite"                 → embedded Postgres (PGlite), data dir from
//                                PGLITE_DATA_DIR; no external server needed
//   - anything else (default)  → node-postgres Pool using *_FILE secrets
//
// Exports:
//   - db                       → Drizzle instance bound to ./schema
//   - Database (type)          → ReturnType of initDatabase, for typing
//
// Lifecycle:
//   In non-production environments the instance is cached on the Node.js
//   global scope (`global.cachedDb`) so hot reloads reuse the existing
//   connection instead of opening a new pool on every module evaluation.
// -----------------------------------------------------------------------------
import { drizzle as drizzleNodePg } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import { Pool } from "pg";
import * as schema from "@ft/shared/schema";
import { getDatabaseConfig } from "@/lib/database/config";

function initDatabase() {
  const config = getDatabaseConfig();
  if (config.driver === "pglite") {
    const client = new PGlite(config.dataDir);
    return drizzlePglite({ client, schema });
  }

  const client = new Pool({ connectionString: config.url });
  return drizzleNodePg({ client, schema });
}

export type Database = ReturnType<typeof initDatabase>;

// Declare a single global variable on NodeJS global scope
declare global {
  var cachedDb: Database | undefined;
}

// Reuse existing connection in dev, or create a new one
export const db = global.cachedDb ?? initDatabase();

if (process.env.NODE_ENV !== "production") {
  global.cachedDb = db;
}
