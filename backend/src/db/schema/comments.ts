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
  comment_id: integer().notNull().primaryKey().generatedAlwaysAsIdentity(),
  user_id: integer()
    .notNull()
    .references(() => users.user_id, { onDelete: "cascade" }),
  discussion_id: integer()
    .notNull()
    .references(() => discussion.discussion_id, { onDelete: "cascade" }),
  //Para poder referenciarse una tabla así misma Drizzle necesita que el tipo de retorno esté anotado.
  parent_id: integer("parent_id").references(
    (): AnyPgColumn => comments.comment_id,
    { onDelete: "set null" },
  ),
  message: text().notNull(),
  created_at: timestamp({ withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`), // Dejamos que SQL rellene la hora del mensaje.
  updated_at: timestamp({ withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export type commentInsert = typeof comments.$inferInsert;
