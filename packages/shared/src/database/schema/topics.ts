import type { InferSelectModel } from "drizzle-orm";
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
    parentId: integer("parent_id").references((): AnyPgColumn => topics.id, {
      onDelete: "cascade",
    }),
  },
  (table) => [unique().on(table.name, table.parentId)],
);

export type topicsInsert = typeof topics.$inferInsert;
export type topicsSelect = typeof topics.$inferSelect;
export type Topic = InferSelectModel<typeof topics>;
