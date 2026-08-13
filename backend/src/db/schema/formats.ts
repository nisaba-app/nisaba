import {
  integer,
  pgTable,
  varchar,
  text,
  primaryKey,
} from "drizzle-orm/pg-core";
import { books } from "./books.ts";

export const formats = pgTable(
  "formats",
  {
    book_id: integer()
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    mime_type: varchar({ length: 255 }).notNull(),
    file_url: text().notNull(),
  },
  (table) => [primaryKey({ columns: [table.book_id, table.mime_type] })],
);

export type formatsInsert = typeof formats.$inferInsert;
