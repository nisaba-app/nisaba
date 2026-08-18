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
//import { createInsertSchema } from "drizzle-zod";
//import type z from "zod";

export const agents = pgTable("agents", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  name: varchar({ length: 255 }).notNull(),
  aliases: text().array(),
  bio: text(),
  external_urls: text().array(),
  user_id: integer("user_id")
    .unique()
    .references(() => users.id, { onDelete: "set null" }),
  pg_id: integer().unique(),
  birth_date: date(),
  death_date: date(),
  created_at: timestamp({ withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updated_at: timestamp({ withTimezone: true }),
});

//export const insertAgentSchema = createInsertSchema(agents).pick({
//  name: true,
//});

//export type InsertAgentSchema = z.infer<typeof insertAgentSchema>;

export type agentInsert = typeof agents.$inferInsert;
export type agentSelect = typeof agents.$inferSelect;
