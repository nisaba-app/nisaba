import type { InferSelectModel } from "drizzle-orm";
import { pgTable, integer, varchar } from "drizzle-orm/pg-core";

export const genres = pgTable("genres", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  name: varchar({ length: 255 }).notNull().unique(),
});

export type genreInsert = typeof genres.$inferInsert;
export type genreSelect = typeof genres.$inferSelect;
export type Genre = InferSelectModel<typeof genres>;
