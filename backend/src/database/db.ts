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
//   - anything else (default)  → node-postgres Pool using DATABASE_URL
//                                (throws if DATABASE_URL is missing)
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
import * as schema from "./schema";

function initDatabase() {
  if (process.env.DB_DRIVER === "pglite") {
    const client = new PGlite(process.env.PGLITE_DATA_DIR);
    return drizzlePglite({ client, schema });
  }

  if (!process.env.DATABASE_URL) {
    throw new Error("Missing DATABASE_URL environment variable.");
  }

  const client = new Pool({ connectionString: process.env.DATABASE_URL });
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
