import "dotenv/config";
import { defineConfig } from "drizzle-kit";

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
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required when DB_DRIVER is not 'pglite'");
  }
  return process.env.DATABASE_URL;
}

export default defineConfig({
  out: "./drizzle",
  schema: "./src/database/schema/index.ts",
  dialect: "postgresql",
  dbCredentials: buildCredentials(),
});
