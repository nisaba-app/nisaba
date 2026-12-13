// `?order=` and `?q=` drive the book-page discussion list. The backend
// mirrors these preset values in its own constants, so edit them together.

export const DISCUSSION_ORDERS = {
  Newest: { label: "Newest" },
  MostComments: { label: "Most Comments" },
} satisfies Record<string, { readonly label: string }>;

export type DiscussionOrder = keyof typeof DISCUSSION_ORDERS;

export const DISCUSSION_ORDER_LIST = Object.keys(
  DISCUSSION_ORDERS,
) as DiscussionOrder[];

export const DEFAULT_DISCUSSION_ORDER: DiscussionOrder = "Newest";
export const DISCUSSION_PAGE_SIZE = 10;

export function parseDiscussionOrder(
  raw: string | null | undefined,
): DiscussionOrder {
  if (DISCUSSION_ORDER_LIST.includes(raw as DiscussionOrder)) {
    return raw as DiscussionOrder;
  }
  return DEFAULT_DISCUSSION_ORDER;
}

export interface DiscussionListQuery {
  order?: DiscussionOrder;
  q?: string;
  page?: number;
}

// Serializes discussion-list state; clean defaults are omitted so the server
// render and client refetches share one rule set.
export function buildDiscussionListQuery({
  order,
  q,
  page,
}: DiscussionListQuery): URLSearchParams {
  const params = new URLSearchParams();
  const search = q?.trim();

  if (page !== undefined && page > 1) params.set("page", String(page));
  if (order && order !== DEFAULT_DISCUSSION_ORDER) params.set("order", order);
  if (search) params.set("q", search);

  return params;
}
