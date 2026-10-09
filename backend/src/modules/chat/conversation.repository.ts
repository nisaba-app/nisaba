import { db } from "../../database/db";
import {
  conversations,
  users,
  type conversationsSelect,
} from "../../database/schema";
import { eq, and, or } from "drizzle-orm";
import type { ConversationInsertSchema } from "./conversation.validation-schema";
import { aliasedTable } from "drizzle-orm";

const owner = aliasedTable(users, "owner");
const partner = aliasedTable(users, "partner");

export type ConversationWithPartner = conversationsSelect & {
  userName: string | null;
  partnerName: string | null;
};

export const conversationRepository = {
  async findOrCreate(
    me: string,
    values: ConversationInsertSchema,
  ): Promise<conversationsSelect> {
    const a = me < values.partnerId ? me : values.partnerId;
    const b = me < values.partnerId ? values.partnerId : me;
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
    return newRow!;
  },
  async listMine(me: string): Promise<ConversationWithPartner[]> {
    return await db
      .select({
        id: conversations.id,
        userId: conversations.userId,
        partnerId: conversations.partnerId,
        userName: owner.name,
        partnerName: partner.name,
      })
      .from(conversations)
      .leftJoin(owner, eq(conversations.userId, owner.id))
      .leftJoin(partner, eq(conversations.partnerId, partner.id))
      .where(or(eq(conversations.userId, me), eq(conversations.partnerId, me)));
  },
  async isParticipant(id: number, me: string): Promise<boolean> {
    const [row] = await db
      .select({ id: conversations.id })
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

  async getById(id: number): Promise<ConversationWithPartner | undefined> {
    const [row] = await db
      .select({
        id: conversations.id,
        userId: conversations.userId,
        partnerId: conversations.partnerId,
        userName: owner.name,
        partnerName: partner.name,
      })
      .from(conversations)
      .leftJoin(owner, eq(conversations.userId, owner.id))
      .leftJoin(partner, eq(conversations.partnerId, partner.id))
      .where(eq(conversations.id, id))
      .limit(1);
    return row;
  },
};
