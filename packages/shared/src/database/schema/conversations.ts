import { serial, pgTable, text, uniqueIndex, check } from "drizzle-orm/pg-core";
import { sql, type InferSelectModel } from "drizzle-orm";
import { users } from "./";

export const conversations = pgTable(
  "conversations",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    partnerId: text("partner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => ({
    uniquePair: uniqueIndex("conversation_pair_unique").on(
      table.userId,
      table.partnerId,
    ),
    orderedPair: check(
      "check_conversation_order_pair",
      sql`${table.userId} < ${table.partnerId}`,
    ),
  }),
);

export type conversationsInsert = typeof conversations.$inferInsert;
export type conversationsSelect = typeof conversations.$inferSelect;
export type Conversations = InferSelectModel<typeof conversations>;
