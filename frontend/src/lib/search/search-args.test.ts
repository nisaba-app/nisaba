import { describe, expect, it } from "vitest";
import {
  filtersFromUrlState,
  hasActiveFilters,
  isSearchableQuery,
  normalizeQuery,
  sameFilters,
  type SearchFilters,
} from "./search-args";
import type { SearchUrlState } from "./url-params";

function urlState(overrides: Partial<SearchUrlState> = {}): SearchUrlState {
  return {
    query: "",
    category: "All",
    order: "Relevance",
    domainValues: [],
    genreValues: [],
    topicValues: [],
    langCodeValues: [],
    ...overrides,
  };
}

function filters(overrides: Partial<SearchFilters> = {}): SearchFilters {
  return {
    category: "All",
    order: "Relevance",
    domainValues: [],
    genreValues: [],
    topicValues: [],
    ...overrides,
  };
}

describe("filtersFromUrlState", () => {
  it("carries the narrowing parts of a URL state over", () => {
    expect(
      filtersFromUrlState(
        urlState({
          category: "Books",
          order: "Alphabetical",
          domainValues: ["fantasy"],
          genreValues: ["scifi", "space"],
          topicValues: ["war"],
        }),
      ),
    ).toEqual({
      category: "Books",
      order: "Alphabetical",
      domainValues: ["fantasy"],
      genreValues: ["scifi", "space"],
      topicValues: ["war"],
    });
  });

  it("drops the page-only params the overlay has no use for", () => {
    const result = filtersFromUrlState(urlState({ page: 4, pageSize: 20 }));

    expect(result).toEqual(filters());
    expect("page" in result).toBe(false);
    expect("pageSize" in result).toBe(false);
  });
});

describe("sameFilters", () => {
  it("compares facet arrays by value, not identity", () => {
    expect(
      sameFilters(
        filters({ genreValues: ["scifi"] }),
        filters({
          genreValues: ["scifi"],
        }),
      ),
    ).toBe(true);
  });

  it("is sensitive to order within a facet array", () => {
    expect(
      sameFilters(
        filters({ genreValues: ["scifi", "space"] }),
        filters({ genreValues: ["space", "scifi"] }),
      ),
    ).toBe(false);
  });

  it("separates different lengths of the same facet", () => {
    expect(
      sameFilters(
        filters({ topicValues: ["scifi"] }),
        filters({ topicValues: ["scifi", "space"] }),
      ),
    ).toBe(false);
  });

  it("separates different categories and orders", () => {
    expect(sameFilters(filters(), filters({ category: "Books" }))).toBe(false);
    expect(sameFilters(filters(), filters({ order: "Popular" }))).toBe(false);
  });
});

describe("query helpers", () => {
  it("trims before measuring", () => {
    expect(normalizeQuery("  dune  ")).toBe("dune");
    expect(isSearchableQuery("  du  ")).toBe(false);
    expect(isSearchableQuery("  dune  ")).toBe(true);
  });

  it("counts a category or an order as an active filter", () => {
    expect(hasActiveFilters({ ...filters(), query: "" })).toBe(false);
    expect(
      hasActiveFilters({ ...filters({ category: "Books" }), query: "" }),
    ).toBe(true);
    expect(
      hasActiveFilters({ ...filters({ order: "Popular" }), query: "" }),
    ).toBe(true);
  });

  // A facet is a narrowing on its own. The overlay otherwise treats a
  // facet-only URL as inert — no request, no badge, a dead submit.
  it("counts a lone facet as an active filter", () => {
    expect(
      hasActiveFilters({ ...filters({ genreValues: ["scifi"] }), query: "" }),
    ).toBe(true);
    expect(
      hasActiveFilters({
        ...filters({ domainValues: ["fantasy"] }),
        query: "",
      }),
    ).toBe(true);
    expect(
      hasActiveFilters({ ...filters({ topicValues: ["war"] }), query: "" }),
    ).toBe(true);
  });

  it("stays inactive for the untouched aggregate defaults", () => {
    expect(hasActiveFilters({ ...filters(), query: "" })).toBe(false);
  });
});
