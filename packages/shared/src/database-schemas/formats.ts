import {
  integer,
  pgTable,
  varchar,
  text,
  primaryKey,
} from "drizzle-orm/pg-core";
import { books } from "./books";
import { MIME_TYPE_MAX_LENGTH } from "../config";

export const formats = pgTable(
  "formats",
  {
    bookId: integer("book_id")
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    mimeType: varchar("mime_type", { length: MIME_TYPE_MAX_LENGTH }).notNull(),
    fileUrl: text("file_url").notNull(),
  },
  (table) => [primaryKey({ columns: [table.bookId, table.mimeType] })],
);

export type FormatsRow = typeof formats.$inferSelect;
