import { index, primaryKey } from "drizzle-orm/pg-core";
import { books } from "./books";
import { topics } from "./topics";
import { pgTable, integer } from "drizzle-orm/pg-core";

export const booksTopics = pgTable(
  "books_topics",
  {
    bookId: integer("book_id")
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    topicId: integer("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.bookId, table.topicId] }),
    index("books_topics_topic_id_idx").on(table.topicId),
  ],
);

export type booksTopicsInsert = typeof booksTopics.$inferInsert;
