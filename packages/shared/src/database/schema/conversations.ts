import {
  serial,
  pgTable,
  text,
  uniqueIndex,
  check,
  integer,
} from "drizzle-orm/pg-core";
import { sql, type InferSelectModel } from "drizzle-orm";
import { users } from "./";

export const conversations = pgTable(
  "conversations",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    partnerId: text("partner_id").references(() => users.id, {
      onDelete: "set null",
    }),
    userLastReadMessageId: integer("user_last_read_message_id")
      .notNull()
      .default(0),
    partnerLastReadMessageId: integer("partner_last_read_message_id")
      .notNull()
      .default(0),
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
