// -----------------------------------------------------------------------------
// Runtime Migration Runner
//
// Applies the SQL files baked into the image at build time to the live database.
//
// Invoked by entrypoint.sh before the server starts.
// -----------------------------------------------------------------------------
import { migrate as migrateNodePg } from "drizzle-orm/node-postgres/migrator";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { drizzle as drizzleNodePg } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import { Pool } from "pg";
import * as schema from "@ft/shared/schema";
import { getDatabaseConfig } from "@/lib/database/config";
import { optionalEnv } from "@ft/shared/secrets";

const MIGRATIONS_FOLDER = optionalEnv("MIGRATIONS_FOLDER", "drizzle");

async function runMigrations() {
  console.log(`[migrate] applying migrations from '${MIGRATIONS_FOLDER}'`);

  const config = getDatabaseConfig();
  if (config.driver === "pglite") {
    const client = new PGlite(config.dataDir);
    await migratePglite(drizzlePglite({ client, schema }), {
      migrationsFolder: MIGRATIONS_FOLDER,
    });
  } else {
    // A dedicated pool: migrations must not compete with (or be blocked by)
    // the application's connection pool.
    const pool = new Pool({ connectionString: config.url });
    try {
      await migrateNodePg(drizzleNodePg({ client: pool, schema }), {
        migrationsFolder: MIGRATIONS_FOLDER,
      });
    } finally {
      await pool.end();
    }
  }

  console.log("[migrate] up to date");
}

runMigrations()
  .then(() => process.exit(0))
  .catch((err: unknown) => {
    console.error("[migrate] FAILED:", err);
    process.exit(1);
  });
