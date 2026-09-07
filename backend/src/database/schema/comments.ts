import {
  integer,
  pgTable,
  timestamp,
  text,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { users } from "./users.ts";
import { discussions } from "./discussions.ts";
import { sql, type InferSelectModel } from "drizzle-orm";

export const comments = pgTable("comments", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  userId: text("user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  discussionId: integer("discussion_id")
    .notNull()
    .references(() => discussions.id, { onDelete: "cascade" }),
  //Para poder referenciarse una tabla así misma Drizzle necesita que el tipo de retorno esté anotado.
  parentId: integer("parent_id").references((): AnyPgColumn => comments.id, {
    onDelete: "set null",
  }),
  content: text().notNull(),
  status: text("status").notNull().default("visible"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`), // Dejamos que SQL rellene la hora del mensaje.
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

export type commentInsert = typeof comments.$inferInsert;
export type commentSelect = typeof comments.$inferSelect;
export type Comment = InferSelectModel <typeof comments>
