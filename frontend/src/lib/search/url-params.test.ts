import { describe, expect, it } from "vitest";
import {
  buildFacetHref,
  buildSearchHref,
  buildSearchParams,
  hasSearchIntent,
  parseSearchParams,
  SEARCH_ROUTE,
  toSearchParams,
  topicIdValues,
  type SearchUrlState,
} from "./url-params";

function state(overrides: Partial<SearchUrlState> = {}): SearchUrlState {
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

function params(query: string): URLSearchParams {
  return new URLSearchParams(query);
}

describe("parseSearchParams", () => {
  it("returns defaults for an empty query string", () => {
    expect(parseSearchParams(params(""))).toEqual(state());
  });

  it("reads the canonical vocabulary, repeated facets and page", () => {
    expect(
      parseSearchParams(
        params(
          "q=dune&category=Books&order=Alphabetical&page=3&pageSize=20" +
            "&domain=fiction&genre=scifi&genre=space&topic=war",
        ),
      ),
    ).toEqual(
      state({
        query: "dune",
        category: "Books",
        order: "Alphabetical",
        domainValues: ["fiction"],
        genreValues: ["scifi", "space"],
        topicValues: ["war"],
        page: 3,
        pageSize: 20,
      }),
    );
  });

  it("is forgiving of hand-edited values", () => {
    expect(parseSearchParams(params("q=%20%20dune%20%20")).query).toBe("dune");
    expect(parseSearchParams(params("category=Novels")).category).toBe("All");
    expect(parseSearchParams(params("order=Random")).order).toBe("Relevance");
    expect(parseSearchParams(params("page=abc")).page).toBeUndefined();
    expect(parseSearchParams(params("page=0")).page).toBeUndefined();
    expect(parseSearchParams(params("genre=&genre=scifi")).genreValues).toEqual(
      ["scifi"],
    );
  });

  it("passes topic values through unchanged, IDs and legacy names alike", () => {
    expect(
      parseSearchParams(params("topic=22&topic=History")).topicValues,
    ).toEqual(["22", "History"]);
  });
});

describe("topicIdValues", () => {
  it("keeps only canonical numeric topic IDs", () => {
    expect(topicIdValues(["22", "History", "843", "0", "-3", "abc"])).toEqual([
      "22",
      "843",
    ]);
  });
});

describe("buildSearchParams", () => {
  it("omits defaults, empty terms and an aggregate page", () => {
    expect(buildSearchParams(state()).toString()).toBe("");
    expect(buildSearchParams(state({ query: "   " })).has("q")).toBe(false);
    expect(buildSearchParams(state()).has("order")).toBe(false);
    expect(buildSearchParams(state({ page: 4 })).has("page")).toBe(false);
  });

  it("writes non-defaults as repeated facet params", () => {
    const built = buildSearchParams(
      state({
        query: "  dune  ",
        category: "Books",
        order: "Popular",
        genreValues: ["scifi", "space"],
        page: 4,
        pageSize: 50,
      }),
    );
    expect(built.get("q")).toBe("dune");
    expect(built.get("category")).toBe("Books");
    expect(built.get("order")).toBe("Popular");
    expect(built.getAll("genre")).toEqual(["scifi", "space"]);
    expect(built.get("page")).toBe("4");
    expect(built.get("pageSize")).toBe("50");
    expect(
      buildSearchParams(state(), { includeDefaults: true }).get("category"),
    ).toBe("All");
  });
});

describe("buildSearchHref", () => {
  it("returns the bare route when empty, the route plus query otherwise", () => {
    expect(buildSearchHref(state())).toBe(SEARCH_ROUTE);
    expect(buildSearchHref(state({ query: "dune" }))).toBe("/search?q=dune");
  });
});

describe("buildFacetHref", () => {
  it("browses a single category by one facet value", () => {
    expect(buildFacetHref("genre", "Fantasy")).toBe(
      "/search?category=Books&genre=Fantasy",
    );
    expect(buildFacetHref("genre", "Fantasy", "Authors")).toBe(
      "/search?category=Authors&genre=Fantasy",
    );
    expect(buildFacetHref("genre", "Science Fiction & Fantasy")).toBe(
      "/search?category=Books&genre=Science+Fiction+%26+Fantasy",
    );
    expect(buildFacetHref("topic", "")).toBe("/search?category=Books");
  });
});

describe("round trip", () => {
  const cases: Array<[string, Partial<SearchUrlState>]> = [
    ["a bare term", { query: "dune" }],
    ["a category", { query: "dune", category: "Authors" }],
    ["users", { query: "ada", category: "Users" }],
    ["alphabetical order", { query: "dune", order: "Alphabetical" }],
    ["popular order", { category: "Books", order: "Popular" }],
    ["a single facet", { query: "dune", domainValues: ["fiction"] }],
    ["topic IDs", { topicValues: ["22", "843"] }],
    ["a legacy topic name", { topicValues: ["History"] }],
    [
      "repeated facets",
      {
        query: "dune",
        genreValues: ["scifi", "space"],
        topicValues: ["war"],
      },
    ],
    [
      "every facet",
      {
        query: "dune",
        category: "Books",
        order: "Alphabetical",
        domainValues: ["fiction"],
        genreValues: ["scifi"],
        topicValues: ["space"],
      },
    ],
    ["a page", { query: "dune", category: "Books", page: 3 }],
    ["a page size", { query: "dune", pageSize: 20 }],
    [
      "an author",
      { category: "Books", order: "Popular", author: "Charles Dickens" },
    ],
    [
      "a fully specified search",
      {
        query: "the regent",
        category: "Books",
        order: "Alphabetical",
        domainValues: ["fiction", "history"],
        genreValues: ["scifi"],
        topicValues: ["space", "war"],
        page: 7,
        pageSize: 50,
      },
    ],
  ];

  it.each(cases)("survives %s", (_label, overrides) => {
    const original = state(overrides);
    const href = buildSearchHref(original);
    const query = href.slice(href.indexOf("?") + 1);
    expect(parseSearchParams(params(query))).toEqual(original);
  });
});

describe("hasSearchIntent", () => {
  it.each([
    ["", false],
    ["page=2", false],
    ["q=&genre=&order=", false],
    ["q=dune", true],
    ["order=Popular", true],
    ["genre=scifi", true],
    ["category=Books", true],
  ])("%j -> %s", (query, expected) => {
    expect(hasSearchIntent(params(query as string))).toBe(expected);
  });
});

/**
 * The shape Next.js delivers to the search page: a plain record with arrays
 * for repeated params. These feed the converted params through the same
 * helpers the page uses, so a converter bug (e.g. collapsing a repeated
 * facet to its last value) fails here.
 */
describe("toSearchParams", () => {
  it("preserves repeated params and parses like the equivalent query string", () => {
    const converted = toSearchParams({
      q: "dune",
      genre: ["scifi", "space"],
      category: undefined,
    });

    expect(converted.getAll("genre")).toEqual(["scifi", "space"]);
    expect(parseSearchParams(converted)).toEqual(
      state({ query: "dune", genreValues: ["scifi", "space"] }),
    );
    expect(hasSearchIntent(converted)).toBe(true);
  });

  it("has no search intent for an empty or page-only record", () => {
    expect(hasSearchIntent(toSearchParams({}))).toBe(false);
    expect(hasSearchIntent(toSearchParams({ page: "2" }))).toBe(false);
  });
});
