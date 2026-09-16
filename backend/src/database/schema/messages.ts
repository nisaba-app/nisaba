import { integer, pgTable, serial, text, index } from "drizzle-orm/pg-core";
import { sql, type InferSelectModel } from "drizzle-orm";
import { conversations, users } from "./";

export const messages = pgTable(
  "messages",
  {
    id: serial("id").primaryKey(),
    conversationId: integer("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    senderId: integer("sender_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    text: text("text").notNull(),
  },
  (table) => ({
    conversationIdx: index("messages_conversation_id_idx").on(
      table.conversationId,
      table.id,
    ),
  }),
);
