import {
  integer,
  pgTable,
  date,
  varchar,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users } from "./users.ts";

export const agents = pgTable("agents", {
  agent_id: integer().primaryKey().generatedByDefaultAsIdentity(),
  name: varchar({ length: 255 }).notNull(),
  aliases: text().array(),
  bio: text(),
  external_urls: text().array(),
  user_id: integer("user_id")
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  pg_id: integer().unique(),
  birth_date: date(),
  death_date: date(),
  created_at: timestamp({ withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updated_at: timestamp({ withTimezone: true }),
});

export type agentInsert = typeof agents.$inferInsert;
