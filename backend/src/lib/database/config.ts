// -----------------------------------------------------------------------------
// Database configuration
//
// Single source of truth for connection settings, shared by the runtime client,
// the migration runner and drizzle-kit. Driver selection and URL construction
// live here so all three agree on the same environment contract.
//
// Driver selection (via DB_DRIVER):
//   - "pglite"                → embedded Postgres; data dir from
//                               PGLITE_DATA_DIR (defaults to ./.pglite)
//   - anything else (default) → node-postgres using *_FILE secrets for
//                               credentials and POSTGRES_CONTAINER_URL for
//                               the host/port
// -----------------------------------------------------------------------------
import { getEnv, getSecret, optionalEnv } from "@ft/shared/secrets";

export type DatabaseConfig =
  | { driver: "pglite"; url: `file:${string}`; dataDir: string }
  | { driver: "postgresql"; url: string };

export function getDatabaseConfig(): DatabaseConfig {
  const dataDir = optionalEnv("PGLITE_DATA_DIR", "./.pglite");
  if (process.env.DB_DRIVER === "pglite") {
    return { driver: "pglite", url: `file:${dataDir}`, dataDir };
  }

  const endpoint = new URL(getEnv("POSTGRES_CONTAINER_URL"));
  const user = getSecret("POSTGRES_USER");
  const dbName = getSecret("POSTGRES_DB");
  const password = getSecret("POSTGRES_PASSWORD");

  return {
    driver: "postgresql",
    url: `postgres://${user}:${password}@${endpoint.hostname}:${endpoint.port || "5432"}/${dbName}`,
  };
}
