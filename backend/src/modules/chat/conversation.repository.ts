import { db } from "../../database/db";
import {
  conversations,
  messages,
  users,
  type conversationsSelect,
} from "@ft/shared/schema";
import { aliasedTable, eq, and, or, desc, gt, ne, sql } from "drizzle-orm";
import type { ConversationInsertSchema } from "./conversation.validation-schema";

const owner = aliasedTable(users, "owner");
const partner = aliasedTable(users, "partner");

export type ConversationWithPartner = {
  id: number;
  userId: string | null;
  partnerId: string | null;
  userName: string | null;
  userImage: string | null;
  partnerName: string | null;
  partnerImage: string | null;
  userLastReadMessageId: number;
  partnerLastReadMessageId: number;
};

export type ConversationInboxItem = ConversationWithPartner & {
  lastMessageText: string | null;
  lastMessageId: number | null;
  lastMessageSenderId: string | null;
  unreadCount: number;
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
  async listMine(me: string): Promise<ConversationInboxItem[]> {
    const rows = await db
      .select({
        id: conversations.id,
        user: {},
        partner: {},
        userId: conversations.userId,
        partnerId: conversations.partnerId,
        userName: owner.name,
        userImage: owner.image,
        partnerName: partner.name,
        partnerImage: partner.image,
        userLastReadMessageId: conversations.userLastReadMessageId,
        partnerLastReadMessageId: conversations.partnerLastReadMessageId,
      })
      .from(conversations)
      .leftJoin(owner, eq(conversations.userId, owner.id))
      .leftJoin(partner, eq(conversations.partnerId, partner.id))
      .where(or(eq(conversations.userId, me), eq(conversations.partnerId, me)));

    //last message of a conversation
    const lastMessage = await db
      .selectDistinctOn([messages.conversationId], {
        conversationId: messages.conversationId,
        id: messages.id,
        text: messages.text,
        senderId: messages.senderId,
      })
      .from(messages)
      .innerJoin(conversations, eq(messages.conversationId, conversations.id))
      .where(or(eq(conversations.userId, me), eq(conversations.partnerId, me)))
      .orderBy(messages.conversationId, desc(messages.id));

    //unread messages per conversation
    const unreadRows = await db
      .select({
        conversationId: messages.conversationId,
        count: sql<number>`count(*)::int`,
      })
      .from(messages)
      .innerJoin(conversations, eq(messages.conversationId, conversations.id))
      .where(
        and(
          or(eq(conversations.userId, me), eq(conversations.partnerId, me)),
          ne(messages.senderId, me),
          gt(
            messages.id,
            sql`case when ${conversations.userId} = ${me}
              then ${conversations.userLastReadMessageId}
            else ${conversations.partnerLastReadMessageId}
            end`,
          ),
        ),
      )
      .groupBy(messages.conversationId);

    //join the queries in memory
    const lasByConversation = new Map(
      lastMessage.map((m) => [m.conversationId, m]),
    );
    const unreadByConversation = new Map(
      unreadRows.map((r) => [r.conversationId, r.count]),
    );

    return rows
      .map((row) => {
        const last = lasByConversation.get(row.id);
        return {
          ...row,
          lastMessageText: last?.text ?? null,
          lastMessageId: last?.id ?? null,
          lastMessageSenderId: last?.senderId ?? null,
          unreadCount: unreadByConversation.get(row.id) ?? 0,
        };
      })
      .sort((a, b) => (b.lastMessageId ?? 0) - (a.lastMessageId ?? 0));
  },
  async setLastRead(
    conversationId: number,
    userId: string,
    lastReadMessageId: number,
  ): Promise<void> {
    const [row] = await db
      .select({
        userId: conversations.userId,
        partnerId: conversations.partnerId,
      })
      .from(conversations)
      .where(eq(conversations.id, conversationId))
      .limit(1);

    if (!row) return;

    //greatest returns the largest value so the cursor never goes backwards
    if (row.userId === userId) {
      await db
        .update(conversations)
        .set({
          userLastReadMessageId: sql`greatest(${conversations.userLastReadMessageId}, ${lastReadMessageId})`,
        })
        .where(eq(conversations.id, conversationId));
      return;
    }

    if (row.partnerId === userId) {
      await db
        .update(conversations)
        .set({
          partnerLastReadMessageId: sql`greatest(${conversations.partnerLastReadMessageId}, ${lastReadMessageId})`,
        })
        .where(eq(conversations.id, conversationId));
    }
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
        userImage: owner.image,
        partnerName: partner.name,
        partnerImage: partner.image,
        userLastReadMessageId: conversations.userLastReadMessageId,
        partnerLastReadMessageId: conversations.partnerLastReadMessageId,
      })
      .from(conversations)
      .leftJoin(owner, eq(conversations.userId, owner.id))
      .leftJoin(partner, eq(conversations.partnerId, partner.id))
      .where(eq(conversations.id, id))
      .limit(1);
    return row;
  },
};
