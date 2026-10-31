import type { ConversationRow } from "../database-schemas";

export type ConversationWithPartner = ConversationRow & {
  userName: string | null;
  partnerName: string | null;
};

export type ChatMessage = {
  id: number;
  conversationId: number;
  senderId: string | null;
  text: string;
  senderName?: string | null;
};

export type ServerSocketEvent =
  | { type: "presence:snapshot"; userIds: string[] }
  | { type: "presence:update"; userId: string; online: boolean }
  | { type: "chat:subscribed"; conversationId: number }
  | { type: "chat:message"; data: ChatMessage }
  | { type: "error"; code: string };

export type ClientSocketEvent =
  | { type: "chat:subscribe"; conversationId: number }
  | { type: "chat:unsubscribe"; conversationId: number }
  | { type: "chat:send"; conversationId: number; text: string };
