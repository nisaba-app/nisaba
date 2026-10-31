// GET /api/search always returns one envelope. Unsearched buckets have an
// empty array and null meta; searched buckets have results and real meta.

import type { ApiMetaResponse } from "./fetch";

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
