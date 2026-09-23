export interface SearchArgs {
  query: string;
  category: string;
  domainValues: string[];
  genreValues: string[];
  topicValues: string[];
  order: string;
}

/** Minimum trimmed query length before any search fetch, list, or submit. */
export const MIN_QUERY_LENGTH = 3;

/** Canonical query normalization: trim edge whitespace only. */
export function normalizeQuery(query: string): string {
  return query.trim();
}

export function isSearchableQuery(query: string): boolean {
  return query.trim().length >= MIN_QUERY_LENGTH;
}

export function buildSearchArgs(args: {
  query: string;
  category: string;
  domainValues: string[];
  genreValues: string[];
  topicValues: string[];
  order: string;
}): SearchArgs {
  return {
    query: normalizeQuery(args.query),
    category: args.category,
    domainValues: args.domainValues,
    genreValues: args.genreValues,
    topicValues: args.topicValues,
    order: args.order,
  };
}
