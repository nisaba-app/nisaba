import type { InferSelectModel } from "drizzle-orm";
import { pgTable, integer, text } from "drizzle-orm/pg-core";

export const domains = pgTable("domains", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  name: text().notNull().unique(),
});

export type domainsInsert = typeof domains.$inferInsert;
export type domainsSelect = typeof domains.$inferSelect;
export type Domain = InferSelectModel<typeof domains>;
