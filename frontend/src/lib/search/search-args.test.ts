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
          query: "dune",
          category: "Books",
          order: "Alphabetical",
          domainValues: ["fantasy"],
          genreValues: ["scifi", "space"],
          topicValues: ["war"],
          page: 4,
          pageSize: 20,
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
});

describe("sameFilters", () => {
  it("compares facet arrays by value and separates any difference", () => {
    expect(
      sameFilters(
        filters({ genreValues: ["scifi"] }),
        filters({ genreValues: ["scifi"] }),
      ),
    ).toBe(true);
    expect(
      sameFilters(
        filters({ genreValues: ["scifi", "space"] }),
        filters({ genreValues: ["space", "scifi"] }),
      ),
    ).toBe(false);
    expect(
      sameFilters(
        filters({ topicValues: ["scifi"] }),
        filters({ topicValues: ["scifi", "space"] }),
      ),
    ).toBe(false);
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

  // A category, an order or a lone facet each narrow the search on their
  // own; without this the overlay would treat them as inert.
  it("counts any narrowing as an active filter", () => {
    expect(hasActiveFilters({ ...filters(), query: "" })).toBe(false);
    expect(
      hasActiveFilters({ ...filters({ category: "Books" }), query: "" }),
    ).toBe(true);
    expect(
      hasActiveFilters({ ...filters({ order: "Popular" }), query: "" }),
    ).toBe(true);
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
});
