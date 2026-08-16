import { pgTable, integer, varchar } from "drizzle-orm/pg-core";
import { domains } from "./domains.ts";

export const genres = pgTable("genres", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  domain_id: integer()
    .notNull()
    .references(() => domains.id, { onDelete: "restrict" }),
  name: varchar({ length: 255 }).notNull().unique(),
});

export type genreInsert = typeof genres.$inferInsert;
