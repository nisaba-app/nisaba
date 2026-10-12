/**
 * Single source of truth for the search vocabulary: which categories exist,
 * how each one is labelled, how its request is shaped and where its results
 * live. Every category-scoped surface — toggles, result groups, links, query
 * params — derives from the tables below instead of repeating literals.
 */

export const FACET_GROUPS = ["domains", "genres", "topics"] as const;
export type FacetGroup = (typeof FACET_GROUPS)[number];

/** Bucket in `SearchResults` holding a category's rows. */
export type ResultsKey = "books" | "agents" | "users";

export interface EntityCategoryEntry {
  readonly label: string;
  /** Query param carrying the search term. */
  readonly searchField: string;
  /** Query param name per facet group; `null` when the category has none. */
  readonly facetKeys: Readonly<Record<FacetGroup, string>> | null;
  readonly pageSize: { readonly single: number; readonly aggregate: number };
  readonly resultsKey: ResultsKey;
  readonly routePrefix: string;
}

export interface AggregateCategoryEntry {
  readonly label: string;
  readonly searchField: null;
  readonly facetKeys: null;
  readonly pageSize: null;
  readonly resultsKey: null;
  readonly routePrefix: null;
}

export type CategoryEntry = EntityCategoryEntry | AggregateCategoryEntry;

/** Panel that searches every entity at once rather than one of them. */
export const AGGREGATE_CATEGORY = "All";

export const ENTITY_SEARCH_CONFIG = {
  Books: {
    label: "Books",
    searchField: "title",
    facetKeys: { domains: "domains", genres: "genres", topics: "topics" },
    pageSize: { single: 20, aggregate: 10 },
    resultsKey: "books",
    routePrefix: "/books",
  },
  Authors: {
    label: "Authors",
    searchField: "name",
    facetKeys: { domains: "domain", genres: "genres", topics: "topic" },
    pageSize: { single: 20, aggregate: 10 },
    resultsKey: "agents",
    routePrefix: "/agents",
  },
  Users: {
    label: "Users",
    searchField: "fullName",
    facetKeys: null,
    pageSize: { single: 10, aggregate: 10 },
    resultsKey: "users",
    routePrefix: "/users",
  },
} satisfies Record<string, EntityCategoryEntry>;

export type EntityCategory = keyof typeof ENTITY_SEARCH_CONFIG;
export type SearchCategory = EntityCategory | typeof AGGREGATE_CATEGORY;

export const SEARCH_CATEGORIES = {
  All: {
    label: AGGREGATE_CATEGORY,
    searchField: null,
    facetKeys: null,
    pageSize: null,
    resultsKey: null,
    routePrefix: null,
  },
  ...ENTITY_SEARCH_CONFIG,
} satisfies Record<SearchCategory, CategoryEntry>;

export const ENTITY_CATEGORIES = Object.keys(
  ENTITY_SEARCH_CONFIG,
) as EntityCategory[];

export const SEARCH_CATEGORY_LIST = Object.keys(
  SEARCH_CATEGORIES,
) as SearchCategory[];

export function isSearchCategory(value: string): value is SearchCategory {
  return value in SEARCH_CATEGORIES;
}

export function getCategoryLabel(category: SearchCategory): string {
  return SEARCH_CATEGORIES[category].label;
}

export function supportsFacets(category: string): boolean {
  return (
    isSearchCategory(category) && SEARCH_CATEGORIES[category].facetKeys !== null
  );
}

export const SEARCH_ORDERS = {
  Relevance: { label: "Relevance" },
  Alphabetical: { label: "Alphabetically" },
} satisfies Record<string, { readonly label: string }>;

export type SearchOrder = keyof typeof SEARCH_ORDERS;

export const SEARCH_ORDER_LIST = Object.keys(SEARCH_ORDERS) as SearchOrder[];

export const ORDER_RELEVANCE = "Relevance" satisfies SearchOrder;
export const ORDER_ALPHABETICAL = "Alphabetical" satisfies SearchOrder;

export interface FilterState {
  category: SearchCategory;
  order: SearchOrder;
  domainValues: string[];
  genreValues: string[];
  topicValues: string[];
}

export function buildRequestParams(
  panelCategory: SearchCategory,
  entityCategory: EntityCategory,
  query: string,
  state: FilterState,
): URLSearchParams {
  const params = new URLSearchParams();
  const panel = SEARCH_CATEGORIES[panelCategory];
  const config = SEARCH_CATEGORIES[entityCategory];

  const facetKeys = panel.facetKeys && config.facetKeys;
  if (facetKeys) {
    const valuesByFacet: Record<FacetGroup, string[]> = {
      domains: state.domainValues,
      genres: state.genreValues,
      topics: state.topicValues,
    };
    for (const [facet, paramName] of Object.entries(facetKeys)) {
      for (const value of valuesByFacet[facet as FacetGroup]) {
        params.append(paramName, value);
      }
    }
  }

  params.set(config.searchField, query);
  params.set(
    "pageSize",
    String(
      panelCategory === AGGREGATE_CATEGORY
        ? config.pageSize.aggregate
        : config.pageSize.single,
    ),
  );

  if (state.order === ORDER_ALPHABETICAL) {
    params.set("by", config.searchField);
    params.set("dir", "asc");
  }

  return params;
}
