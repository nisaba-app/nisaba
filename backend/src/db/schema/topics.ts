import {
  pgTable,
  integer,
  varchar,
  unique,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

export const topics = pgTable(
  "topics",
  {
    topic_id: integer().primaryKey().generatedByDefaultAsIdentity(),
    name: varchar({ length: 255 }).notNull(),
    parent_id: integer("parent_id").references(
      (): AnyPgColumn => topics.topic_id,
    ),
  },
  (table) => [unique("unique_topic").on(table.name, table.parent_id)],
);

export type topicsInsert = typeof topics.$inferInsert;
