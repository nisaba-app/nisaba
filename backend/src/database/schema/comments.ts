import {
  integer,
  pgTable,
  timestamp,
  text,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { users } from "./users.ts";
import { discussion } from "./discussions.ts";
import { sql } from "drizzle-orm";

export const comments = pgTable("comments", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  user_id: integer("user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  discussion_id: integer()
    .notNull()
    .references(() => discussion.id, { onDelete: "cascade" }),
  //Para poder referenciarse una tabla así misma Drizzle necesita que el tipo de retorno esté anotado.
  parent_id: integer("parent_id").references((): AnyPgColumn => comments.id, {
    onDelete: "set null",
  }),
  content: text().notNull(),
  created_at: timestamp({ withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`), // Dejamos que SQL rellene la hora del mensaje.
  updated_at: timestamp({ withTimezone: true }),
});

export type commentInsert = typeof comments.$inferInsert;
export type commentSelect = typeof comments.$inferSelect;
