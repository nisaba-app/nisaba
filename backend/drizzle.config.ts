import "dotenv/config";
import { getDatabaseConfig } from "@/lib/database/config";
import { defineConfig } from "drizzle-kit";

const config = getDatabaseConfig();

const base = {
  out: "./drizzle",
  schema: "../packages/shared/src/database/schema/index.ts",
  dialect: "postgresql",
} as const;

export default config.driver === "pglite"
  ? defineConfig({
      ...base,
      driver: "pglite",
      dbCredentials: { url: config.dataDir },
    })
  : defineConfig({
      ...base,
      dbCredentials: { url: config.url },
    });
