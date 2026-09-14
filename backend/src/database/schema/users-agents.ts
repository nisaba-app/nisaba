import { primaryKey } from "drizzle-orm/pg-core";
import { integer, pgTable, text } from "drizzle-orm/pg-core";
import { users, agents } from "./";
import type { InferSelectModel } from "drizzle-orm";

export const usersAgents = pgTable(
  "user_agents",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    agentId: integer("agent_id")
      .notNull()
      .references(() => agents.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.userId, table.agentId] })],
);

export type usersAgentsInsert = typeof usersAgents.$inferInsert;
export type usersAgents = InferSelectModel<typeof usersAgents>;
