/**
 * Canonical `/search` URL vocabulary.
 *
 * Single source of truth for the `/search` query string: what the params are
 * called, how they are written, and how they are read back. Both the navbar
 * overlay and the results page go through here, so the URL a user sees is
 * produced by exactly one code path.
 *
 * The vocabulary is deliberately category-agnostic. `q`/`domain`/`genre`/`topic`
 * mean the same thing whatever `category` says, and `GET /api/search` resolves
 * them to per-entity column names server-side. This module therefore never
 * mentions `title`, `name`, `fullName`, `domains` or `topics` — those are the
 * old per-entity names and only appear on the wire as deprecated aliases.
 */

import {
  AGGREGATE_CATEGORY,
  DEFAULT_ORDER,
  isSearchCategory,
  SEARCH_ORDER_LIST,
  type SearchCategory,
  type SearchOrder,
} from "./request-params";

/** Facet params, in the order they are written to the URL. */
export const URL_FACET_PARAMS = [
  "domain",
  "genre",
  "topic",
  "langCode",
] as const;
export type UrlFacetParam = (typeof URL_FACET_PARAMS)[number];

export const PARAM_QUERY = "q";
export const PARAM_CATEGORY = "category";
export const PARAM_ORDER = "order";
export const PARAM_PAGE = "page";
export const PARAM_PAGE_SIZE = "pageSize";
export const PARAM_AUTHOR = "author";

export const SEARCH_ROUTE = "/search";

export interface SearchUrlState {
  query: string;
  category: SearchCategory;
  order: SearchOrder;
  domainValues: string[];
  genreValues: string[];
  topicValues: string[];
  langCodeValues: string[];
  author?: string;
  favouritedBookId?: string;
  page?: number;
  pageSize?: number;
}

function toStringArray(params: URLSearchParams, key: string): string[] {
  return params.getAll(key).filter((value) => value !== "");
}

function isTopicId(value: string): boolean {
  return /^[1-9]\d*$/.test(value) && Number(value) <= 2147483647;
}

/** Picks the canonical numeric topic IDs out of a facet value list. */
export function topicIdValues(values: string[]): string[] {
  return values.filter(isTopicId);
}

function toPositiveInt(value: string | null): number | undefined {
  if (value === null || value === "") return undefined;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 1) return undefined;
  return Math.trunc(parsed);
}

/**
 * Reads a `/search` query string back into state. Unrecognised values fall
 * back to defaults rather than throwing, so a hand-edited or stale link still
 * renders something sensible.
 */
export function isSearchOrder(value: string): value is SearchOrder {
  return (SEARCH_ORDER_LIST as string[]).includes(value);
}

export function parseSearchParams(params: URLSearchParams): SearchUrlState {
  const category = params.get(PARAM_CATEGORY);
  const order = params.get(PARAM_ORDER);

  return {
    query: params.get(PARAM_QUERY)?.trim() ?? "",
    category:
      category && isSearchCategory(category) ? category : AGGREGATE_CATEGORY,
    order: order && isSearchOrder(order) ? order : DEFAULT_ORDER,
    domainValues: toStringArray(params, "domain"),
    genreValues: toStringArray(params, "genre"),
    topicValues: toStringArray(params, "topic"),
    langCodeValues: toStringArray(params, "langCode"),
    author: params.get(PARAM_AUTHOR)?.trim() || undefined,
    favouritedBookId: params.get("favouritedBookId") || undefined,
    page: toPositiveInt(params.get(PARAM_PAGE)),
    pageSize: toPositiveInt(params.get(PARAM_PAGE_SIZE)),
  };
}

/**
 * Writes state back to a query string.
 *
 * Defaults are omitted so `/search` stays readable and shareable. Facet
 * values are written as repeated params (`?genre=a&genre=b`), which is what
 * the backend accepts. Canonical `topic` values are topic IDs; legacy names
 * are tolerated on read, never rewritten here.
 *
 * `category: "All"` is written explicitly only when it is not the default, and
 * is omitted entirely by callers that want the bare aggregate form.
 */
export function buildSearchParams(
  state: SearchUrlState,
  options: { includeDefaults?: boolean } = {},
): URLSearchParams {
  const { includeDefaults = false } = options;
  const params = new URLSearchParams();

  const query = state.query.trim();
  if (query) params.set(PARAM_QUERY, query);

  if (state.category !== AGGREGATE_CATEGORY || includeDefaults) {
    params.set(PARAM_CATEGORY, state.category);
  }

  if (state.order !== DEFAULT_ORDER || includeDefaults) {
    params.set(PARAM_ORDER, state.order);
  }

  const facetValues: Record<UrlFacetParam, string[]> = {
    domain: state.domainValues,
    genre: state.genreValues,
    topic: state.topicValues,
    langCode: state.langCodeValues ?? [],
  };
  for (const facet of URL_FACET_PARAMS) {
    for (const value of facetValues[facet]) {
      if (value) params.append(facet, value);
    }
  }

  const author = state.author?.trim();
  if (author) params.set(PARAM_AUTHOR, author);

  // `page` is meaningless in the aggregate panel: there is no single page to
  // advance, so it is never written there.
  if (state.page !== undefined && state.category !== AGGREGATE_CATEGORY) {
    params.set(PARAM_PAGE, String(state.page));
  }

  if (state.favouritedBookId) {
    params.set("favouritedBookId", state.favouritedBookId);
  }

  if (state.pageSize !== undefined) {
    params.set(PARAM_PAGE_SIZE, String(state.pageSize));
  }

  return params;
}

/** The full href for a search state, ready for `router.push`. */
export function buildSearchHref(
  state: SearchUrlState,
  options?: { includeDefaults?: boolean },
): string {
  const query = buildSearchParams(state, options).toString();
  return query ? `${SEARCH_ROUTE}?${query}` : SEARCH_ROUTE;
}

export function buildFacetHref(
  facet: UrlFacetParam,
  value: string,
  category: SearchCategory = "Books",
): string {
  return buildSearchHref({
    query: "",
    category,
    order: DEFAULT_ORDER,
    domainValues: facet === "domain" ? [value] : [],
    genreValues: facet === "genre" ? [value] : [],
    topicValues: facet === "topic" ? [value] : [],
    langCodeValues: facet === "langCode" ? [value] : [],
  });
}

/** The shape Next.js actually delivers for `searchParams`: repeated params
 * arrive as arrays, absent ones as `undefined`. */
export type SearchParamsInput = Record<string, string | string[] | undefined>;

/**
 * Next.js hands `searchParams` to a page as a plain record, not a
 * `URLSearchParams`, and collapses repeated params into an array. Rebuilding
 * the instance here keeps `parseSearchParams` and `hasSearchIntent` on one
 * input type.
 */
export function toSearchParams(input: SearchParamsInput): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const entry of value) params.append(key, entry);
    } else {
      params.set(key, value);
    }
  }
  return params;
}

/**
 * Whether a `/search` href carries any search intent at all.
 *
 * The page redirects home when it does not, so that `/search` on its own is
 * never a dead end while `/search?order=Popular` — which has no `q` but a
 * clear browse intent — still renders.
 */
export function hasSearchIntent(params: URLSearchParams): boolean {
  for (const [key] of params) {
    if (key === PARAM_PAGE) continue;
    const value = params.get(key);
    if (value !== null && value !== "") return true;
  }
  return false;
}
