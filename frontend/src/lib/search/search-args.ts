import { AGGREGATE_CATEGORY, ORDER_RELEVANCE } from "./request-params";
import type { FilterState } from "./request-params";

export interface SearchArgs extends FilterState {
  query: string;
}

export const MIN_QUERY_LENGTH = 3; // Trimmed

// True when anything narrows the search, so the filter badge and the
// empty-query search are driven by one rule.
export function hasActiveFilters(args: SearchArgs): boolean {
  if (args.category !== AGGREGATE_CATEGORY) return true;
  return args.order !== ORDER_RELEVANCE;
}

export function normalizeQuery(query: string): string {
  return query.trim();
}

export function isSearchableQuery(query: string): boolean {
  return query.trim().length >= MIN_QUERY_LENGTH;
}
