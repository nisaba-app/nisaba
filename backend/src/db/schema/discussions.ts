import {
  integer,
  pgTable,
  varchar,
  timestamp,
} from "drizzle-orm/pg-core";
import { books } from "./books.ts";
import { users } from "./users.ts";
import { sql } from "drizzle-orm";

export const discussion = pgTable("discussions", {
  discussion_id: integer().primaryKey().generatedByDefaultAsIdentity(),
  title: varchar({ length: 255 }).notNull(),
  book_id: integer()
    .notNull()
    .references(() => books.book_id, { onDelete: "cascade" }),
  user_id: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  created_at: timestamp({ withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updated_at: timestamp({ withTimezone: true }),
});

export type discussionInsert = typeof discussion.$inferInsert;
