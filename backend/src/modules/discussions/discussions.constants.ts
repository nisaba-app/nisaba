// -----------------------------------------------------------------------------
// Discussion Constants
//
// Vocabulary and defaults for `GET /books/:id/discussions`, same module-local
// shape as `search.constants.ts`. The frontend mirrors the preset values in
// its own labels/URL layer (`frontend/src/lib/discussions/order.ts`); if the
// two sides drift, the backend schema answers with a 400 instead of silently
// misbehaving, but keep them in sync when editing.
// -----------------------------------------------------------------------------

import type { SortParams } from "@/database/queries/search-engine";

export const DISCUSSION_ORDERS = ["Newest", "MostComments"] as const;
export type DiscussionOrder = (typeof DISCUSSION_ORDERS)[number];

export const DEFAULT_DISCUSSION_ORDER: DiscussionOrder = "Newest";
export const DISCUSSION_PAGE_SIZE = 10;

export function translateDiscussionOrder(order: DiscussionOrder): SortParams {
  if (order === "MostComments") {
    return { by: "commentCount", dir: "desc" };
  }

  return { by: "createdAt", dir: "desc" };
}
