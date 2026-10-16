import { AGGREGATE_CATEGORY, ORDER_RELEVANCE } from "./request-params";
import type { SearchCategory, SearchOrder } from "./request-params";
import type { SearchUrlState } from "./url-params";

export interface SearchFilters {
  category: SearchCategory;
  order: SearchOrder;
  domainValues: string[];
  genreValues: string[];
  topicValues: string[];
}

export interface SearchArgs extends SearchFilters {
  query: string;
}

export const MIN_QUERY_LENGTH = 3; // Trimmed

// True when anything narrows the search, so the filter badge and the
// empty-query search are driven by one rule.
export function hasActiveFilters(args: SearchArgs): boolean {
  if (args.category !== AGGREGATE_CATEGORY) return true;
  if (args.order !== ORDER_RELEVANCE) return true;
  return (
    args.domainValues.length > 0 ||
    args.genreValues.length > 0 ||
    args.topicValues.length > 0
  );
}

export function normalizeQuery(query: string): string {
  return query.trim();
}

export function isSearchableQuery(query: string): boolean {
  return query.trim().length >= MIN_QUERY_LENGTH;
}

export function filtersFromUrlState(state: SearchUrlState): SearchFilters {
  return {
    category: state.category,
    order: state.order,
    domainValues: state.domainValues,
    genreValues: state.genreValues,
    topicValues: state.topicValues,
  };
}

export function sameFilters(a: SearchFilters, b: SearchFilters): boolean {
  return (
    a.category === b.category &&
    a.order === b.order &&
    sameValues(a.domainValues, b.domainValues) &&
    sameValues(a.genreValues, b.genreValues) &&
    sameValues(a.topicValues, b.topicValues)
  );
}

function sameValues(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}
