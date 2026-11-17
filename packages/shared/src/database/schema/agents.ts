import {
  integer,
  pgTable,
  varchar,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { sql, type InferSelectModel } from "drizzle-orm";
import { users } from "./users";

export const agents = pgTable("agents", {
  id: integer().primaryKey().generatedByDefaultAsIdentity(),
  name: varchar({ length: 255 }).notNull(),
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
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export type agentInsert = typeof agents.$inferInsert;
export type agentSelect = typeof agents.$inferSelect;
export type Agent = InferSelectModel<typeof agents>;
