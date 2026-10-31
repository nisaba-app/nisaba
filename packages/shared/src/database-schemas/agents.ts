import {
  integer,
  pgTable,
  varchar,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users } from "./auth";
import { NAME_MAX_LENGTH } from "../config";

export const agents = pgTable("agents", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  name: varchar({ length: NAME_MAX_LENGTH }).notNull(),
  aliases: text().array(),
  image: text("image"),
  bio: text(),
  externalUrls: text("external_urls").array(),
  userId: text("user_id")
    .unique()
    .references(() => users.id, { onDelete: "set null" }),
  pgId: integer("pg_id").unique(),
  birthDate: integer("birth_date"),
  deathDate: integer("death_date"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

export type AgentRow = typeof agents.$inferSelect;
export type CreateAgentRow = typeof agents.$inferInsert;
export type UpdateAgentRow = Partial<Omit<CreateAgentRow, "id">>;
