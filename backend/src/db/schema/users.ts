import {
  pgTable,
  integer,
  varchar,
  text,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const userRoles = pgEnum("user_roles", [
  "user",
  "agent",
  "administrator",
]);

export const users = pgTable("users", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  full_name: varchar({ length: 255 }).notNull(),
  username: varchar({ length: 255 }).notNull().unique(),
  image: text(),
  email: text().notNull().unique(),
  password: text(),
  role: userRoles().notNull().default("user"),
  last_login_at: timestamp({ withTimezone: true }),
  created_at: timestamp({ withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updated_at: timestamp({ withTimezone: true }),
});

export type userInsert = typeof users.$inferInsert;
