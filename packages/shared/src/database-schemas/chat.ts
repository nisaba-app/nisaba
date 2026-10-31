import {
  integer,
  pgTable,
  serial,
  text,
  index,
  uniqueIndex,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users } from "./auth";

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
  },
  (table) => [
    uniqueIndex("conversation_pair_unique").on(table.userId, table.partnerId),
    check(
      "check_conversation_order_pair",
      sql`${table.userId} < ${table.partnerId}`,
    ),
  ],
);

export const messages = pgTable(
  "messages",
  {
    id: serial("id").primaryKey(),
    conversationId: integer("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    senderId: text("sender_id").references(() => users.id, {
      onDelete: "set null",
    }),
    text: text("text").notNull(),
  },
  (table) => [
    index("messages_conversation_id_idx").on(table.conversationId, table.id),
  ],
);

export type MessageRow = typeof messages.$inferSelect;
export type CreateMessageRow = typeof messages.$inferInsert;

export type ConversationRow = typeof conversations.$inferSelect;
