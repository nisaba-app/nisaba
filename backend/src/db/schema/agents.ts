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
  agent_id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 255 }).notNull(),
  aliases: text().array(),
  bio: text(),
  external_urls: text().array(),
  id: text("id")
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  pg_id: integer().unique(),
  date_start: date(),
  date_end: date(),
  created_at: timestamp({ withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updated_at: timestamp({ withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export type agentInsert = typeof agents.$inferInsert;
