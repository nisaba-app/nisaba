import { db } from "../../database/db";
import {
  messages,
  type messageInsert,
  type messageSelect,
} from "../../database/schema";
import { eq, asc } from "drizzle-orm";

export const messagesRepository = {
  async listByConversation(conversationId: number): Promise<messageSelect[]> {
    const row = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(asc(messages.id));
    return row;
  },
  async insert(values: messageInsert): Promise<messageSelect | undefined> {
    const [newRow] = await db.insert(messages).values(values).returning();
    return newRow;
  },
};
