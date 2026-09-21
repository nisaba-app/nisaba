import { db } from "../../database/db";
import { conversations, type conversationsSelect } from "../../database/schema";
import { eq, and, or } from "drizzle-orm";
import type { ConversationInsertSchema } from "./conversation.validation-schema";

export const conversationRepository = {
  async findOrCreate(
    me: string,
    values: ConversationInsertSchema,
  ): Promise<conversationsSelect> {
    const [a, b] = [me, values.partnerId].sort();
    const [row] = await db
      .select()
      .from(conversations)
      .where(and(eq(conversations.userId, a), eq(conversations.partnerId, b)))
      .limit(1);
    if (row) return row;
    const [newRow] = await db
      .insert(conversations)
      .values({ userId: a, partnerId: b })
      .returning();
    return newRow;
  },
  async listMine(me: string): Promise<conversationsSelect[]> {
    const rows = await db
      .select()
      .from(conversations)
      .where(or(eq(conversations.userId, me), eq(conversations.partnerId, me)));
    return rows;
  },
  async isParticipant(id: number, me: string): Promise<boolean> {
    const [row] = await db
      .select()
      .from(conversations)
      .where(
        and(
          eq(conversations.id, id),
          or(eq(conversations.userId, me), eq(conversations.partnerId, me)),
        ),
      )
      .limit(1);
    if (row) return true;
    return false;
  },

  async getById(id: number): Promise<conversationsSelect | undefined> {
    const [row] = await db
      .select()
      .from(conversations)
      .where(eq(conversations.id, id))
      .limit(1);
    return row;
  },
};
