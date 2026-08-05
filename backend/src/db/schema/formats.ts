
import { integer, pgTable, varchar, text } from "drizzle-orm/pg-core";
import { books } from "./books.ts"

export const formats = pgTable("formats", {
    formats_id: integer().primaryKey().generatedByDefaultAsIdentity(),
    book_id: integer().references(() => books.book_id, { onDelete: 'cascade'}),
    mime_type: varchar( {length: 255 }).notNull(),
    file_url: text(),
});

export type formatsInsert = typeof formats.$inferInsert;