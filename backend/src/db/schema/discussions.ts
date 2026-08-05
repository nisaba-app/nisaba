import { integer, pgTable, varchar, timestamp } from "drizzle-orm/pg-core";
import { books } from "./books.ts";
import { users } from "./users.ts";
import { sql } from "drizzle-orm";

export const discussion = pgTable("discussions", {
    discussion_id: integer().primaryKey().generatedAlwaysAsIdentity().notNull(),
    title: varchar( { length: 255 }).notNull(),
    book_id: integer().notNull().references(() => books.book_id, { onDelete: 'cascade'}),
    user_id: integer().notNull().references(() => users.user_id, { onDelete: 'cascade'}),
    created_at: timestamp({ withTimezone: true }).notNull().default(sql`CURRENT_TIMESTAMP`),
    updated_at: timestamp({ withTimezone: true }).notNull().default(sql`CURRENT_TIMESTAMP`),
});

export type discussionInsert = typeof discussion.$inferInsert;