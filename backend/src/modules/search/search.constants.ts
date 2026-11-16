// -----------------------------------------------------------------------------
// Search Constants
//
// Single source of truth for the `/api/search` vocabulary and for the
// translation between the flat, category-agnostic URL params the client sends
// and the per-entity field names the query builders actually understand.
//
// The two vocabularies disagree on purpose of history, not by accident:
// books filter on `domains`/`genres`/`topics` while agents filter on
// `domain`/`genres`/`topic`. Encoding that asymmetry in the URL would force
// every client to know which category it is talking to, so it lives here
// instead and the client only ever sees `domain`/`genre`/`topic`.
// -----------------------------------------------------------------------------

export const SEARCH_CATEGORIES = ["All", "Books", "Authors", "Users"] as const;
export type SearchCategory = (typeof SEARCH_CATEGORIES)[number];

export type EntityCategory = Exclude<SearchCategory, "All">;

/** Panel that searches every entity at once rather than one of them. */
export const AGGREGATE_CATEGORY = "All";

export const DEFAULT_CATEGORY: SearchCategory = AGGREGATE_CATEGORY;

export function isEntityCategory(
  category: SearchCategory,
): category is EntityCategory {
  return category !== AGGREGATE_CATEGORY;
}

/** The categories the aggregate panel fans out to, in display order. */
export const ENTITY_CATEGORIES: readonly EntityCategory[] = [
  "Books",
  "Authors",
  "Users",
];

export const SEARCH_ORDERS = ["Relevance", "Alphabetical", "Popular"] as const;
export type SearchOrder = (typeof SEARCH_ORDERS)[number];

export const DEFAULT_ORDER: SearchOrder = "Relevance";

/** Facet groups the client may filter by, regardless of category. */
export const FACET_KEYS = [
  "domain",
  "genre",
  "topic",
  "langCode",
  "author",
] as const;
export type FacetKey = (typeof FACET_KEYS)[number];

/**
 * URL-facing category -> entity field names. A `null` entry means the entity
 * has no such facet, so the filter is simply not forwarded.
 */
export const CATEGORY_FIELD_MAP: Record<
  EntityCategory,
  {
    readonly term: string;
    readonly domain: string | null;
    readonly genre: string | null;
    readonly topic: string | null;
    readonly langCode: string | null;
    readonly author: string | null;
  }
> = {
  Books: {
    term: "title",
    domain: "domains",
    genre: "genres",
    topic: "topics",
    langCode: "langCode",
    author: "agents",
  },
  Authors: {
    term: "name",
    domain: "domain",
    genre: "genres",
    topic: "topic",
    langCode: null,
    author: null,
  },
  Users: {
    term: "fullName",
    domain: null,
    genre: null,
    topic: null,
    langCode: null,
    author: null,
  },
};

/** Which bucket of the response envelope a category's rows land in. */
export const CATEGORY_BUCKET: Record<EntityCategory, string> = {
  Books: "books",
  Authors: "agents",
  Users: "users",
};

/** Column behind `order=Popular`. Only books carry it. */
export const POPULAR_SORT_COLUMN = "pgDownloadCount";

/**
 * `pageSize` serves two roles. In a single-category search it is the page
 * size; in the aggregate panel there is no single page, so it becomes the
 * per-bucket cap.
 */
export const DEFAULT_PAGESIZE_SINGLE = 20;
export const DEFAULT_PAGESIZE_AGGREGATE = 10;

export interface SortTranslation {
  by?: string;
  dir?: string;
}

/**
 * Maps a category-agnostic order onto the per-entity column the engine sorts
 * on. Returning `{}` leaves the engine's relevance default in place, which is
 * what `Relevance` means and also how `Popular` degrades on entities that
 * have no popularity signal.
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

/**
 * Term params retired in favour of `q`. Kept so links written against the
 * old per-entity endpoints keep working; see `search.service.ts` for how hits
 * are instrumented.
 */
export const LEGACY_TERM_ALIASES = ["title", "name", "fullName"] as const;

/** Facet params retired in favour of `domain`/`genre`/`topic`. */
export const LEGACY_FACET_ALIASES: Record<string, FacetKey> = {
  domains: "domain",
  genres: "genre",
  topics: "topic",
};
