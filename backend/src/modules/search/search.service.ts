// -----------------------------------------------------------------------------
// Search Service
//
// Turns a validated `GET /api/search` query into one or more entity queries
// and folds the results into a single envelope.
//
// The client sends one vocabulary (`q`, `domain`, `genre`, `topic`) that does
// not change with the selected category. Everything entity-specific — which
// column holds the term, how each facet is spelled, which column `Popular`
// sorts on — is resolved here. Callers never see those names.
// -----------------------------------------------------------------------------
import type {
  Agent,
  ApiMetaResponse,
  Book,
  SearchBucketKey,
  SearchEnvelope,
  User,
} from "@ft/shared";
import { searchAgents } from "@/database/queries/agent.queries";
import { searchBooks } from "@/database/queries/book.queries";
import type { SearchParams } from "@/database/queries/search-engine";
import { searchUsers } from "@/database/queries/user.queries";
import { stripSensitiveFields } from "@/modules/users/user-redaction";
import {
  AGGREGATE_CATEGORY,
  CATEGORY_BUCKET,
  CATEGORY_FIELD_MAP,
  DEFAULT_CATEGORY,
  DEFAULT_ORDER,
  DEFAULT_PAGESIZE_AGGREGATE,
  DEFAULT_PAGESIZE_SINGLE,
  ENTITY_CATEGORIES,
  FACET_KEYS,
  LEGACY_FACET_ALIASES,
  LEGACY_TERM_ALIASES,
  POPULAR_SORT_COLUMN,
  isEntityCategory,
  translateOrder,
  type EntityCategory,
  type FacetKey,
  type SearchCategory,
  type SearchOrder,
} from "./search.constants";
import type { SearchQueryParamsSchema } from "./search.validation-schema";

type BookRow = Book & Record<string, unknown>;
type AgentRow = Agent & Record<string, unknown>;
type UserRow = User & Record<string, unknown>;

export interface NormalizedSearchRequest {
  q?: string;
  category: SearchCategory;
  order: SearchOrder;
  domain: string[];
  genre: string[];
  topic: string[];
  topicId: number[];
  langCode: string[];
  author: string[];
  favouritedBookId?: number;
  page?: number;
  pageSize?: number;
}

export interface NormalizeResult {
  request: NormalizedSearchRequest;
  /** Deprecated params that were honoured, for instrumentation. */
  legacyUsed: string[];
}

function toValues(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  const list = Array.isArray(value) ? value : [value];
  return list.filter((entry) => entry !== undefined && entry !== "");
}

const MAX_INT32 = 2147483647;
export function isTopicId(value: string): boolean {
  return /^[1-9]\d*$/.test(value) && Number(value) <= MAX_INT32;
}

/**
 * Folds deprecated aliases onto the canonical vocabulary and records which
 * ones were used so the removal window can be driven by real traffic.
 */
export function normalizeSearchParams(
  raw: SearchQueryParamsSchema,
): NormalizeResult {
  const legacyUsed: string[] = [];

  let q = raw.q;
  if (q === undefined) {
    for (const alias of LEGACY_TERM_ALIASES) {
      if (raw[alias] !== undefined) {
        q = raw[alias];
        legacyUsed.push(alias);
        break;
      }
    }
  }

  const facets = {} as Record<FacetKey, string[]>;
  for (const key of FACET_KEYS) {
    const canonical = toValues(raw[key]);
    if (canonical.length > 0) {
      facets[key] = canonical;
      continue;
    }

    // No canonical value, so fall back to the deprecated alias for this facet
    // if the caller sent one.
    const alias = Object.keys(LEGACY_FACET_ALIASES).find(
      (name) => LEGACY_FACET_ALIASES[name] === key,
    );
    const aliased = alias
      ? toValues(
          raw[alias as keyof SearchQueryParamsSchema] as
            string | string[] | undefined,
        )
      : [];

    if (alias && aliased.length > 0) legacyUsed.push(alias);
    facets[key] = aliased;
  }

  // Topic URLs carry numeric IDs (canonical). Legacy name values are still
  // accepted for old links. Split per value; never drop either bucket silently.
  const topicIds: number[] = [];
  const topicNames: string[] = [];
  for (const value of facets.topic) {
    if (isTopicId(value)) topicIds.push(Number(value));
    else topicNames.push(value);
  }
  if (topicNames.length > 0) {
    legacyUsed.push("topic(name)");
  }

  let order = raw.order;
  if (order === undefined) {
    // Only the one sort that had a user-facing meaning is translated. Any
    // other `by` names an entity column that the flat vocabulary cannot
    // express; honouring it would reintroduce that coupling, so it is
    // recorded and ignored rather than silently mapped to something else.
    if (raw.by !== undefined) {
      legacyUsed.push("by");
      if (raw.by === POPULAR_SORT_COLUMN && raw.dir === "desc") {
        order = "Popular";
      }
    }
  }

  // Query params arrive as strings. The schema coerces them, but this
  // function is also called directly (tests, future internal callers), so it
  // does not assume a coerced input.
  const toPositiveInt = (value: number | string | undefined) => {
    if (value === undefined || value === "") return undefined;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.trunc(parsed) : undefined;
  };

  return {
    request: {
      q,
      category: raw.category ?? DEFAULT_CATEGORY,
      order: order ?? DEFAULT_ORDER,
      domain: facets.domain,
      genre: facets.genre,
      topic: topicNames,
      topicId: topicIds,
      langCode: facets.langCode,
      author: facets.author,
      favouritedBookId: raw.favouritedBookId
        ? (toPositiveInt(raw.favouritedBookId) ?? undefined)
        : undefined,
      page: toPositiveInt(raw.page),
      pageSize: toPositiveInt(raw.pageSize),
    },
    legacyUsed,
  };
}

/**
 * Builds the per-entity query. Every filter written here comes from a known
 * key, which is what keeps the engine's unknown-field throw unreachable.
 */
export function buildEntityQuery(
  category: EntityCategory,
  request: NormalizedSearchRequest,
): SearchParams {
  const map = CATEGORY_FIELD_MAP[category];
  const filters: Record<string, unknown> = {};

  if (request.q) filters[map.term] = request.q;

  if (category === "Users" && request.favouritedBookId) {
    filters.favouritedBookId = request.favouritedBookId;
  }

  for (const facet of FACET_KEYS) {
    if (facet === "topic") continue;
    const target = map[facet];
    const values = request[facet];
    if (target !== null && values.length > 0) {
      filters[target] = values;
    }
  }

  // Numeric topic IDs are canonical; legacy names remain a fallback.
  if (request.topicId.length > 0) {
    if (map.topicId !== null) filters[map.topicId] = request.topicId;
  } else if (map.topic !== null && request.topic.length > 0) {
    filters[map.topic] = request.topic;
  }

  const aggregate = request.category === AGGREGATE_CATEGORY;

  return {
    filters,
    pagination: {
      // In the aggregate panel there is no single page to advance, so `page`
      // is pinned and `pageSize` becomes a per-bucket cap.
      page: aggregate ? 1 : request.page,
      pageSize:
        request.pageSize ??
        (aggregate ? DEFAULT_PAGESIZE_AGGREGATE : DEFAULT_PAGESIZE_SINGLE),
    },
    sort: translateOrder(request.order, category),
  };
}

type Searcher = (params: SearchParams) => Promise<{
  data: (BookRow & AgentRow & UserRow)[];
  meta: ApiMetaResponse;
}>;

const SEARCHERS: Record<EntityCategory, Searcher> = {
  Books: searchBooks as unknown as Searcher,
  Authors: searchAgents as unknown as Searcher,
  Users: searchUsers as unknown as Searcher,
};

function emptyBucketMeta(): SearchEnvelope<BookRow, AgentRow, UserRow>["meta"] {
  return { books: null, agents: null, users: null };
}

export async function executeSearch(
  request: NormalizedSearchRequest,
): Promise<SearchEnvelope<BookRow, AgentRow, UserRow>> {
  const categories = isEntityCategory(request.category)
    ? [request.category]
    : ENTITY_CATEGORIES;

  const settled = await Promise.allSettled(
    categories.map((category) =>
      SEARCHERS[category](buildEntityQuery(category, request)),
    ),
  );

  const data: SearchEnvelope<BookRow, AgentRow, UserRow>["data"] = {
    books: [],
    agents: [],
    users: [],
  };
  const meta = emptyBucketMeta();

  settled.forEach((outcome, index) => {
    const category = categories[index];
    if (!category) return;
    const bucket = CATEGORY_BUCKET[category] as SearchBucketKey;

    // One failing bucket degrades to an empty list rather than sinking the
    // whole response; the others still render.
    if (outcome.status === "rejected") {
      console.error(
        `[search] bucket "${bucket}" failed:`,
        outcome.reason instanceof Error
          ? outcome.reason.message
          : outcome.reason,
      );
      return;
    }

    const rows = outcome.value.data as Record<string, unknown>[];
    data[bucket] = (
      category === "Users" ? rows.map(stripSensitiveFields) : rows
    ) as never;
    meta[bucket] = outcome.value.meta;
  });

  return { data, meta };
}
