// -----------------------------------------------------------------------------
// Search Constants
//
// Single source of truth for `/api/search` params and their mapping to
// per-entity query builder fields.
//
// Normalizes historical schema inconsistencies (e.g., books use
// `domains`/`topics` while authors use `domain`/`topic`) so clients always
// send `domain`/`genre`/`topic`.
// -----------------------------------------------------------------------------

export const SEARCH_CATEGORIES = ["All", "Books", "Authors", "Users"] as const;
export type SearchCategory = (typeof SEARCH_CATEGORIES)[number];

export type EntityCategory = Exclude<SearchCategory, "All">;

/** Searches across all entity categories at once. */
export const AGGREGATE_CATEGORY = "All";

export const DEFAULT_CATEGORY: SearchCategory = AGGREGATE_CATEGORY;

export function isEntityCategory(
  category: SearchCategory,
): category is EntityCategory {
  return category !== AGGREGATE_CATEGORY;
}

/** Categories queried in aggregate searches, in display order. */
export const ENTITY_CATEGORIES: readonly EntityCategory[] = [
  "Books",
  "Authors",
  "Users",
];

export const SEARCH_ORDERS = ["Relevance", "Alphabetical", "Popular"] as const;
export type SearchOrder = (typeof SEARCH_ORDERS)[number];

export const DEFAULT_ORDER: SearchOrder = "Relevance";

/** Supported client-facing filter facets. */
export const FACET_KEYS = [
  "domain",
  "genre",
  "topic",
  "langCode",
  "author",
] as const;
export type FacetKey = (typeof FACET_KEYS)[number];

/** Maps URL facets to entity field names (`null` omits the filter). */
export const CATEGORY_FIELD_MAP: Record<
  EntityCategory,
  {
    readonly term: string;
    readonly domain: string | null;
    readonly genre: string | null;
    readonly topic: string | null;
    readonly topicId: string | null;
    readonly langCode: string | null;
    readonly author: string | null;
  }
> = {
  Books: {
    term: "title",
    domain: "domains",
    genre: "genres",
    topic: "topics",
    topicId: "topicIds",
    langCode: "langCode",
    author: "agents",
  },
  Authors: {
    term: "name",
    domain: "domain",
    genre: "genres",
    topic: "topic",
    topicId: "topicIds",
    langCode: null,
    author: null,
  },
  Users: {
    term: "fullName",
    domain: null,
    genre: null,
    topic: null,
    topicId: null,
    langCode: null,
    author: null,
  },
};

/** Response envelope key for each category's results. */
export const CATEGORY_BUCKET: Record<EntityCategory, string> = {
  Books: "books",
  Authors: "agents",
  Users: "users",
};

/** Sort column for `order=Popular` (Books only). */
export const POPULAR_SORT_COLUMN = "pgDownloadCount";

/** Default `pageSize`: page limit for single-category, or per-bucket cap for aggregate. */
export const DEFAULT_PAGESIZE_SINGLE = 20;
export const DEFAULT_PAGESIZE_AGGREGATE = 10;

export interface SortTranslation {
  by?: string;
  dir?: string;
}

/**
 * Translates a search order into an entity sort column.
 * Returns `{}` to use default relevance (for `Relevance` or unsupported `Popular`).
 */
export function translateOrder(
  order: SearchOrder,
  category: EntityCategory,
): SortTranslation {
  if (order === "Alphabetical") {
    return { by: CATEGORY_FIELD_MAP[category].term, dir: "asc" };
  }

  if (order === "Popular" && category === "Books") {
    return { by: POPULAR_SORT_COLUMN, dir: "desc" };
  }

  return {};
}

/** Deprecated term params mapped to `q` for backwards compatibility (tracked in `search.service.ts`). */
export const LEGACY_TERM_ALIASES = ["title", "name", "fullName"] as const;

/** Deprecated facet params mapped to `domain`/`genre`/`topic`. */
export const LEGACY_FACET_ALIASES: Record<string, FacetKey> = {
  domains: "domain",
  genres: "genre",
  topics: "topic",
};
