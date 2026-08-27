import {
  integer,
  pgTable,
  varchar,
  timestamp,
  text,
} from "drizzle-orm/pg-core";
import { books } from "./books.ts";
import { users } from "./users.ts";
import { sql, type InferSelectModel } from "drizzle-orm";

export const discussions = pgTable("discussions", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  title: varchar({ length: 255 }).notNull(),
  bookId: integer("book_id")
    .notNull()
    .references(() => books.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

export type discussionInsert = typeof discussions.$inferInsert;
export type discussionSelect = typeof discussions.$inferSelect;
export type Discussion = InferSelectModel <typeof discussions>
