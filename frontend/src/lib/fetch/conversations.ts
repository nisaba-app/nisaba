import { Conversations } from "@ft/shared";
import { apiFetch, apiPostFetch } from "./fetch";
import { ConversationWithPartner } from "@/types";

export async function createConversation(partnerId: string) {
  return await apiPostFetch<Conversations, { partnerId: string }>(
    "conversations",
    { partnerId },
  );
}

// Get all my conversations (requires session → needs the cookie forwarded)
export async function fetchConversation(cookie: string) {
  return await apiFetch<ConversationWithPartner[]>("conversations", {
    options: {
      headers: { cookie },
      //      cache: "no-store",
    },
  });
}
