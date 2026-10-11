import "dotenv/config";
import { defineConfig } from "drizzle-kit";
import fs from "node:fs";

function buildCredentials(): { url: string; driver?: "pglite" } {
  const url = getUrl();
  if (process.env.DB_DRIVER === "pglite") {
    return { url, driver: "pglite" };
  }
  return { url };
}

function getUrl(): string {
  if (process.env.DB_DRIVER === "pglite") {
    return process.env.PGLITE_DATA_DIR
      ? `file:${process.env.PGLITE_DATA_DIR}`
      : "file:./.pglite";
  }

  const user = process.env.POSTGRES_USER || "db_user";
  const dbName = process.env.POSTGRES_DB || "db_test";
  const host = process.env.DATABASE_HOST || "postgresql_db";

  if (!process.env.POSTGRES_PASSWORD_FILE) {
    throw new Error(
      "POSTGRES_PASSWORD_FILE is required when DB_DRIVER is not pglite",
    );
  }

  const password = fs
    .readFileSync(process.env.POSTGRES_PASSWORD_FILE, "utf8")
    .trim();
  return `postgres://${user}:${password}@${host}:5432/${dbName}`;
}

export default defineConfig({
  out: "./drizzle",
  schema: "../packages/shared/src/database/schema/index.ts",
  dialect: "postgresql",
  dbCredentials: buildCredentials(),
});
