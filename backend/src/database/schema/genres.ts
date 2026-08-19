import { pgTable, integer, varchar } from "drizzle-orm/pg-core";
import { domains } from "./domains.ts";

export const genres = pgTable("genres", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  domainId: integer("domain_id")
    .notNull()
    .references(() => domains.id, { onDelete: "restrict" }),
  name: varchar({ length: 255 }).notNull().unique(),
});

export type genreInsert = typeof genres.$inferInsert;
export type genreSelect = typeof genres.$inferSelect;
