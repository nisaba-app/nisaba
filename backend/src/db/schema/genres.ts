import { pgTable, integer, varchar } from "drizzle-orm/pg-core";
import { domains } from "./domains.ts";

export const genres = pgTable ("genres", {
    genre_id: integer().primaryKey().generatedAlwaysAsIdentity(),
    domain_id: integer().notNull().references(() => domains.domain_id, { onDelete: 'cascade'}),
    category: varchar({ length: 255 }).notNull().unique(),
});

export type genreInsert = typeof genres.$inferInsert;