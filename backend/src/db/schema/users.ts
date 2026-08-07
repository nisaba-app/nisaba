import {
  pgTable,
  varchar,
  text,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  full_name: text("full_name").notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  emailVerified: boolean("email_verified").notNull(),
  image: text("image"),
  role: text("role"),
  createdAt: timestamp("created_at", {
    precision: 6,
    withTimezone: true,
  }).notNull(),
  updatedAt: timestamp("updated_at", {
    precision: 6,
    withTimezone: true,
  }).notNull(),
});

/* export const users = pgTable("users", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  full_name: varchar({ length: 255 }).notNull(),
  username: varchar({ length: 255 }).notNull().unique(),
  image: varchar({ length: 700 }),
  email: varchar({ length: 255 }).notNull().unique(),
  password: varchar({ length: 255 }).notNull(),
  role: text(),
  last_login_at: timestamp({ withTimezone: true }).notNull().default(sql`CURRENT_TIMESTAMP`),
  created_at: timestamp({ withTimezone: true }).notNull().default(sql`CURRENT_TIMESTAMP`),
  updated_at: timestamp({ withTimezone: true }).notNull().default(sql`CURRENT_TIMESTAMP`),
}); */

export type userInsert = typeof users.$inferInsert;
