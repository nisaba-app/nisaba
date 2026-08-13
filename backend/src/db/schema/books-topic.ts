import { primaryKey } from "drizzle-orm/pg-core";
import { books } from "./books.ts";
import { topics } from "./topics.ts";
import { pgTable, integer } from "drizzle-orm/pg-core";

export const booksTopics = pgTable(
  "books_topics",
  {
    book_id: integer()
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    topic_id: integer()
      .notNull()
      .references(() => topics.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.book_id, table.topic_id] })],
);

export type booksTopicsInsert = typeof booksTopics.$inferInsert;
