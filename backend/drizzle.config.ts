import "dotenv/config";
import { defineConfig } from "drizzle-kit";
import fs from "fs";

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

  let password = process.env.POSTGRES_PASSWORD || "password";
  if (process.env.POSTGRES_PASSWORD_FILE) {
    try {
      password = fs.readFileSync(process.env.POSTGRES_PASSWORD_FILE, "utf8").trim();
    } catch {
      // fallback to env or default
    }
  }

  return `postgres://${user}:${password}@${host}:5432/${dbName}`;
}

export default defineConfig({
  out: "./drizzle",
  schema: "./src/database/schema/index.ts",
  dialect: "postgresql",
  dbCredentials: buildCredentials(),
});
