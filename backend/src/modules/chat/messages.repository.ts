import { db } from "../../database/db";
import {
  messages,
  users,
  type CreateMessageRow,
  type MessageRow,
} from "@ft/shared";
import { eq, asc } from "drizzle-orm";

export type MessageWithSender = MessageRow & { senderName: string | null };

export const messagesRepository = {
  async listByConversation(
    conversationId: number,
  ): Promise<MessageWithSender[]> {
    const rows = await db
      .select({
        id: messages.id,
        conversationId: messages.conversationId,
        senderId: messages.senderId,
        text: messages.text,
        senderName: users.name,
      })
      .from(messages)
      .leftJoin(users, eq(messages.senderId, users.id))
      .where(eq(messages.conversationId, conversationId))
      .orderBy(asc(messages.id));
    return rows;
  },
  async insert(values: CreateMessageRow): Promise<MessageRow | undefined> {
    const [newRow] = await db.insert(messages).values(values).returning();
    return newRow;
  },
};
