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
//   - anything else (default)  → node-postgres Pool using secret + env vars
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
import fs from "node:fs";
import * as schema from "@ft/shared/schema";

function getEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`❌ Missing critical environment variable: ${key}`);
  }
  return value;
}

// Exported so the migration runner can open its own connection
export function getDatabaseUrl(): string {
  const user = getEnv("POSTGRES_USER");
  const dbName = getEnv("POSTGRES_DB");
  const host = getEnv("DATABASE_HOST");

  const passwordFile = getEnv("POSTGRES_PASSWORD_FILE");
  const password = fs.readFileSync(passwordFile, "utf8").trim();

  return `postgres://${user}:${password}@${host}:5432/${dbName}`;
}

function initDatabase() {
  if (process.env.DB_DRIVER === "pglite") {
    const dataDir = getEnv("PGLITE_DATA_DIR");
    const client = new PGlite(dataDir);
    return drizzlePglite({ client, schema });
  }

  const client = new Pool({ connectionString: getDatabaseUrl() });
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
