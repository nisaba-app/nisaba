import {
  primaryKey,
  pgTable,
  integer,
  varchar,
  unique,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { books } from "./books";
import { NAME_MAX_LENGTH } from "../config";

export const topics = pgTable(
  "topics",
  {
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    name: varchar({ length: NAME_MAX_LENGTH }).notNull(),
    parentId: integer("parent_id").references((): AnyPgColumn => topics.id, {
      onDelete: "cascade",
    }),
  },
  (table) => [unique().on(table.name, table.parentId)],
);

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
  (table) => [primaryKey({ columns: [table.bookId, table.topicId] })],
);

export type TopicRow = typeof topics.$inferSelect;
export type CreateTopicRow = typeof topics.$inferInsert;
export type UpdateTopicRow = Partial<Omit<CreateTopicRow, "id">>;

export type BookTopicRow = typeof booksTopics.$inferSelect;
