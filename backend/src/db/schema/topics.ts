import {
  pgTable,
  integer,
  varchar,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

export const topics = pgTable("topics", {
  topic_id: integer().notNull().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 255 }),
  parent_id: integer("parent_id").references(
    (): AnyPgColumn => topics.topic_id,
  ),
});

export type topicsInsert = typeof topics.$inferInsert;
