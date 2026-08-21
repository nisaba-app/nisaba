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
    bookId: integer("book_id")
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    mimeType: varchar("mime_type", { length: 255 }).notNull(),
    fileUrl: text("file_url").notNull(),
  },
  (table) => [primaryKey({ columns: [table.bookId, table.mimeType] })],
);

export type formatsInsert = typeof formats.$inferInsert;
