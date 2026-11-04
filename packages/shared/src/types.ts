import type { ERROR_CODES } from "./config";

export type ApiSuccessResponse<T> = {
  success: true;
  data: T;
  error: null;
  meta: ApiMetaResponse | null;
};

export type ApiMetaResponse = {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export type ApiErrorResponse = {
  success: false;
  data: null;
  error: {
    status: number;
    code: keyof typeof ERROR_CODES;
    message: string;
    details?: unknown;
  };
  meta: null;
};

// GET /api/search always returns one envelope. Unsearched buckets have an
// empty array and null meta; searched buckets have results and real meta.

export const SEARCH_BUCKETS = ["books", "agents", "users"] as const;

export type SearchBucketKey = (typeof SEARCH_BUCKETS)[number];

export type SearchData<TBooks, TAgents, TUsers> = {
  books: TBooks[];
  agents: TAgents[];
  users: TUsers[];
};

export type SearchMeta = {
  [K in SearchBucketKey]: ApiMetaResponse | null;
};

export type SearchEnvelope<TBooks, TAgents, TUsers> = {
  data: SearchData<TBooks, TAgents, TUsers>;
  meta: SearchMeta;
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
  | {
      type: "chat:read";
      conversationId: number;
      userId: string;
      lastReadMessageId: number;
    }
  | { type: "error"; code: string };

export type ClientSocketEvent =
  | { type: "chat:subscribe"; conversationId: number }
  | { type: "chat:unsubscribe"; conversationId: number }
  | { type: "chat:send"; conversationId: number; text: string }
  | { type: "chat:mark-read"; conversationId: number };
