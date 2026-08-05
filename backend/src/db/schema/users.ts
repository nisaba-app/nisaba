import { integer, pgTable, varchar, text, timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const users = pgTable("users", {
  user_id: integer().primaryKey().generatedAlwaysAsIdentity(),
  full_name: varchar({ length: 255 }).notNull(),
  username: varchar({ length: 255 }).notNull().unique(),
  image: varchar({ length: 700 }),
  email: varchar({ length: 255 }).notNull().unique(),
  password: varchar({ length: 255 }).notNull(),
  role: text(),
  last_login_at: timestamp({ withTimezone: true }).notNull().default(sql`CURRENT_TIMESTAMP`),
  created_at: timestamp({ withTimezone: true }).notNull().default(sql`CURRENT_TIMESTAMP`),
  updated_at: timestamp({ withTimezone: true }).notNull().default(sql`CURRENT_TIMESTAMP`),
});

export type userInsert = typeof users.$inferInsert;