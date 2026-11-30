export type ConversationWithPartner = {
  id: number;
  userId: string | null;
  partnerId: string | null;
  userName: string | null;
  userImage: string | null;
  partnerName: string | null;
  partnerImage: string | null;
  lastMessageText: string | null;
  lastMessageId: number | null;
  lastMessageSenderId: string | null;
  unreadCount: number;
};

export type Conversation = {
  id: number;
  userId: string;
  partnerId: string;
  userName: string | null;
  userImage: string | null;
  partnerName: string | null;
  partnerImage: string | null;
  userLastReadMessageId: number;
  partnerLastReadMessageId: number;
};
