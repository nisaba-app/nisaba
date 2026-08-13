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
    id: integer().primaryKey().generatedByDefaultAsIdentity(),
    name: varchar({ length: 255 }).notNull(),
    parent_id: integer("parent_id").references(
      (): AnyPgColumn => topics.id,
    ),
  },
  (table) => [unique("unique_topic").on(table.name, table.parent_id)],
);

export type topicsInsert = typeof topics.$inferInsert;
