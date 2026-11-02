/**
 * Presentation vocabulary for search: which categories exist, how each is
 * labelled, where its rows link to, and how results are ordered.
 */

export const FACET_GROUPS = ["domains", "genres", "topics"] as const;
export type FacetGroup = (typeof FACET_GROUPS)[number];

/** Facet param names used in the `/search` URL and by the API. */
export const FACET_PARAMS = ["domain", "genre", "topic", "langCode"] as const;
export type FacetParam = (typeof FACET_PARAMS)[number];

/** Bucket in the search envelope holding a category's rows. */
export type ResultsKey = "books" | "agents" | "users";

export interface CategoryEntry {
  readonly label: string;
  /** Deep-link prefix for a row of this category. */
  readonly routePrefix: string;
  readonly resultsKey: ResultsKey;
}

/** Panel that searches every entity at once rather than one of them. */
export const AGGREGATE_CATEGORY = "All";

export const CATEGORY_CONFIG = {
  Books: {
    label: "Books",
    resultsKey: "books",
    routePrefix: "/books",
  },
  Authors: {
    label: "Authors",
    resultsKey: "agents",
    routePrefix: "/agents",
  },
  Users: {
    label: "Users",
    resultsKey: "users",
    routePrefix: "/users",
  },
} satisfies Record<string, CategoryEntry>;

export type EntityCategory = keyof typeof CATEGORY_CONFIG;
export type SearchCategory = EntityCategory | typeof AGGREGATE_CATEGORY;

export const SEARCH_CATEGORIES: Record<
  SearchCategory,
  Partial<CategoryEntry>
> = {
  All: { label: AGGREGATE_CATEGORY },
  ...CATEGORY_CONFIG,
};

export const ENTITY_CATEGORIES = Object.keys(
  CATEGORY_CONFIG,
) as EntityCategory[];

export const SEARCH_CATEGORY_LIST = [
  AGGREGATE_CATEGORY,
  ...ENTITY_CATEGORIES,
] as SearchCategory[];

export function isSearchCategory(value: string): value is SearchCategory {
  return value in SEARCH_CATEGORIES;
}

export function getCategoryLabel(category: SearchCategory): string {
  return SEARCH_CATEGORIES[category]?.label ?? category;
}

/**
 * Detail-link prefix for a category, falling back to the search route for the
 * aggregate panel, which has no rows of its own.
 */
export function getRoutePrefix(category: SearchCategory): string {
  return SEARCH_CATEGORIES[category]?.routePrefix ?? "/search";
}

/**
 * Whether a category accepts domain/genre/topic filters. Users does not, so
 * the facet controls are hidden for it.
 */
export function supportsFacets(category: SearchCategory): boolean {
  return category === "Books" || category === "Authors";
}

export const SEARCH_ORDERS = {
  Relevance: { label: "Relevance" },
  Alphabetical: { label: "Alphabetically" },
  Popular: { label: "Popular" },
} satisfies Record<string, { readonly label: string }>;

export type SearchOrder = keyof typeof SEARCH_ORDERS;

export const SEARCH_ORDER_LIST = Object.keys(SEARCH_ORDERS) as SearchOrder[];

export const ORDER_RELEVANCE: SearchOrder = "Relevance";
export const ORDER_ALPHABETICAL: SearchOrder = "Alphabetical";
export const ORDER_POPULAR: SearchOrder = "Popular";

export const DEFAULT_ORDER: SearchOrder = ORDER_RELEVANCE;
