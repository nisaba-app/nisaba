import type { SearchData, SearchEnvelope, SearchMeta } from "@ft/shared";
import { apiFetch } from "./fetch";
import type { Agent, Book } from "@ft/shared";
import { User } from "../auth-client";

/**
 * Result buckets plus the per-bucket meta the API returns. A `null` meta
 * means the bucket was not searched because a different category was chosen.
 */
export type SearchResults = SearchEnvelope<Book, Agent, User>;

/** Shape of a successful `GET /api/search` body. */
export type SearchResponse = {
  data: SearchData<Book, Agent, User>;
  meta: SearchMeta;
};

export interface SearchRequestOptions {
  signal?: AbortSignal;
}

export async function fetchSearch(
  params: URLSearchParams,
  { signal }: SearchRequestOptions = {},
): Promise<SearchResponse | null> {
  const res = await apiFetch<SearchData<Book, Agent, User>>("search", {
    query: params,
    options: signal ? { signal } : undefined,
  });

  if (!res.success) return null;

  // `apiFetch` is typed for the single-entity envelope, so `meta` arrives as
  // `ApiMetaResponse | null` even though this endpoint returns a map of one
  // meta per bucket. Narrow rather than trust it.
  const meta = res.meta as SearchMeta | null;
  return {
    data: res.data,
    meta: meta ?? { books: null, agents: null, users: null },
  };
}
