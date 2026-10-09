export const ORDER_RELEVANCE = "Relevance";
export const ORDER_ALPHABETICAL = "Alphabetic";

export const AGGREGATE_CATEGORY = "All";

const FACET_CATEGORIES: readonly string[] = ["Books", "Authors"];

export interface FilterState {
  category: string;
  order: string;
  domainValues: string[];
  genreValues: string[];
  topicValues: string[];
}

const ENTITY_CONFIG: Record<
  string,
  {
    searchField: string;
    facetKeys?: Record<string, string>;
    pageSize: { single: number; aggregate: number };
  }
> = {
  Books: {
    searchField: "title",
    facetKeys: { domains: "domains", genres: "genres", topics: "topics" },
    pageSize: { single: 20, aggregate: 20 },
  },
  Authors: {
    searchField: "name",
    facetKeys: { domains: "domain", genres: "genres", topics: "topic" },
    pageSize: { single: 20, aggregate: 10 },
  },
  Users: {
    searchField: "fullName",
    pageSize: { single: 20, aggregate: 10 },
  },
};

const VALUES_BY_FACET = {
  domains: "domainValues",
  genres: "genreValues",
  topics: "topicValues",
} as const;

export function supportsFacets(panelCategory: string): boolean {
  return FACET_CATEGORIES.includes(panelCategory);
}

export function buildRequestParams(
  panelCategory: string,
  entityCategory: string,
  query: string,
  state: FilterState,
): URLSearchParams {
  const params = new URLSearchParams();
  const config = ENTITY_CONFIG[entityCategory];
  if (config === undefined) return params;

  const facetKeys = supportsFacets(panelCategory)
    ? config.facetKeys
    : undefined;
  if (facetKeys !== undefined) {
    for (const [facet, valuesKey] of Object.entries(VALUES_BY_FACET)) {
      state[valuesKey].forEach((value) =>
        params.append(facetKeys[facet], value),
      );
    }
  }

  params.set(config.searchField, query);
  const sizes = config.pageSize;
  params.set(
    "pageSize",
    String(
      panelCategory === AGGREGATE_CATEGORY ? sizes.aggregate : sizes.single,
    ),
  );

  if (state.order === ORDER_ALPHABETICAL) {
    params.set("by", config.searchField);
    params.set("dir", "asc");
  }

  return params;
}
