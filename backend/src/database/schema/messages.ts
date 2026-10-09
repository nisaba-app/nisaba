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
    senderId: text("sender_id")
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

export type messageInsert = typeof messages.$inferInsert;
export type messageSelect = typeof messages.$inferSelect;
export type Message = InferSelectModel<typeof messages>;
