import { describe, expect, it } from "vitest";
import {
  buildFacetHref,
  buildSearchHref,
  buildSearchParams,
  hasSearchIntent,
  parseSearchParams,
  SEARCH_ROUTE,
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

  it("reads the canonical vocabulary", () => {
    const parsed = parseSearchParams(
      params("q=dune&category=Books&order=Alphabetical&page=3&pageSize=20"),
    );
    expect(parsed).toMatchObject({
      query: "dune",
      category: "Books",
      order: "Alphabetical",
      page: 3,
      pageSize: 20,
    });
  });

  it("reads repeated facets as an array", () => {
    const parsed = parseSearchParams(params("genre=scifi&genre=space"));
    expect(parsed.genreValues).toEqual(["scifi", "space"]);
  });

  it("reads every facet group", () => {
    const parsed = parseSearchParams(
      params("domain=fiction&genre=scifi&topic=space"),
    );
    expect(parsed.domainValues).toEqual(["fiction"]);
    expect(parsed.genreValues).toEqual(["scifi"]);
    expect(parsed.topicValues).toEqual(["space"]);
  });

  it("trims the query term", () => {
    expect(parseSearchParams(params("q=%20%20dune%20%20")).query).toBe("dune");
  });

  it("falls back to the aggregate panel for an unknown category", () => {
    expect(parseSearchParams(params("category=Novels")).category).toBe("All");
  });

  it("falls back to relevance for an unknown order", () => {
    expect(parseSearchParams(params("order=Random")).order).toBe("Relevance");
  });

  it("ignores a non-numeric page rather than producing NaN", () => {
    expect(parseSearchParams(params("page=abc")).page).toBeUndefined();
  });

  it("ignores a page below 1", () => {
    expect(parseSearchParams(params("page=0")).page).toBeUndefined();
  });

  it("drops empty facet values", () => {
    expect(parseSearchParams(params("genre=&genre=scifi")).genreValues).toEqual(
      ["scifi"],
    );
  });

  it("reads the Popular order", () => {
    expect(parseSearchParams(params("order=Popular")).order).toBe("Popular");
  });

  it("keeps canonical topic IDs", () => {
    expect(parseSearchParams(params("topic=22&topic=843")).topicValues).toEqual(
      ["22", "843"],
    );
  });

  it("keeps legacy topic names unchanged", () => {
    expect(parseSearchParams(params("topic=History")).topicValues).toEqual([
      "History",
    ]);
  });

  it("keeps mixed topic names and IDs as given (no silent drop)", () => {
    expect(
      parseSearchParams(params("topic=History&topic=22")).topicValues,
    ).toEqual(["History", "22"]);
  });
});

describe("topicIdValues", () => {
  it("keeps only canonical numeric topic IDs", () => {
    expect(topicIdValues(["22", "History", "843", "0", "-3", "abc"])).toEqual([
      "22",
      "843",
    ]);
  });

  it("returns an empty list when no IDs are present", () => {
    expect(topicIdValues(["History", "War"])).toEqual([]);
  });
});


describe("buildSearchParams", () => {
  it("omits defaults so the URL stays readable", () => {
    expect(buildSearchParams(state()).toString()).toBe("");
  });

  it("writes a non-default category", () => {
    expect(
      buildSearchParams(state({ category: "Books" })).get("category"),
    ).toBe("Books");
  });

  it("omits the aggregate category by default", () => {
    expect(buildSearchParams(state({ category: "All" })).has("category")).toBe(
      false,
    );
  });

  it("writes the aggregate category when defaults are requested", () => {
    expect(
      buildSearchParams(state({ category: "All" }), {
        includeDefaults: true,
      }).get("category"),
    ).toBe("All");
  });

  it("omits a default order but writes a non-default one", () => {
    expect(buildSearchParams(state()).has("order")).toBe(false);
    expect(buildSearchParams(state({ order: "Popular" })).get("order")).toBe(
      "Popular",
    );
  });

  it("writes facet values as repeated params", () => {
    const built = buildSearchParams(state({ genreValues: ["scifi", "space"] }));
    expect(built.getAll("genre")).toEqual(["scifi", "space"]);
  });

  it("trims the term before writing it", () => {
    expect(buildSearchParams(state({ query: "  dune  " })).get("q")).toBe(
      "dune",
    );
  });

  it("omits an empty term", () => {
    expect(buildSearchParams(state({ query: "   " })).has("q")).toBe(false);
  });

  it("never writes a page in the aggregate panel", () => {
    const built = buildSearchParams(state({ page: 4 }));
    expect(built.has("page")).toBe(false);
  });

  it("writes a page for a single category", () => {
    expect(
      buildSearchParams(state({ category: "Books", page: 4 })).get("page"),
    ).toBe("4");
  });

  it("writes an explicit page size", () => {
    expect(buildSearchParams(state({ pageSize: 50 })).get("pageSize")).toBe(
      "50",
    );
  });
});

describe("buildSearchHref", () => {
  it("returns the bare route when there is nothing to encode", () => {
    expect(buildSearchHref(state())).toBe(SEARCH_ROUTE);
  });

  it("appends the query string when there is state", () => {
    expect(buildSearchHref(state({ query: "dune" }))).toBe("/search?q=dune");
  });
});

describe("buildFacetHref", () => {
  it("browses books by one genre", () => {
    expect(buildFacetHref("genre", "Fantasy")).toBe(
      "/search?category=Books&genre=Fantasy",
    );
  });

  it("browses books by one topic", () => {
    expect(buildFacetHref("topic", "Chess")).toBe(
      "/search?category=Books&topic=Chess",
    );
  });

  it("browses books by a topic ID", () => {
    expect(buildFacetHref("topic", "22")).toBe(
      "/search?category=Books&topic=22",
    );
  });

  it("encodes spaces and ampersands", () => {
    expect(buildFacetHref("genre", "Science Fiction & Fantasy")).toBe(
      "/search?category=Books&genre=Science+Fiction+%26+Fantasy",
    );
  });

  it("writes no facet param for an empty value", () => {
    expect(buildFacetHref("genre", "")).toBe("/search?category=Books");
    expect(buildFacetHref("topic", "")).toBe("/search?category=Books");
  });

  it("drops the query, the order and the page", () => {
    const written = params(
      buildFacetHref("genre", "Fantasy").slice(SEARCH_ROUTE.length + 1),
    );
    expect(written.has("q")).toBe(false);
    expect(written.has("order")).toBe(false);
    expect(written.has("page")).toBe(false);
    expect(written.has("domain")).toBe(false);
  });

  it("takes the category a tag belongs to", () => {
    expect(buildFacetHref("genre", "Fantasy", "Authors")).toBe(
      "/search?category=Authors&genre=Fantasy",
    );
  });

  it("describes a search the results page will accept", () => {
    const href = buildFacetHref("genre", "Fantasy");
    const written = params(href.slice(href.indexOf("?") + 1));
    expect(hasSearchIntent(written)).toBe(true);
    expect(parseSearchParams(written)).toEqual(
      state({
        category: "Books",
        genreValues: ["Fantasy"],
      }),
    );
  });
});

describe("round trip", () => {
  const cases: Array<[string, Partial<SearchUrlState>]> = [
    ["a bare term", { query: "dune" }],
    ["a trimmed term", { query: "dune", category: "Books" }],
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
  it("is false for an empty query string", () => {
    expect(hasSearchIntent(params(""))).toBe(false);
  });

  it("is false for a bare page param", () => {
    expect(hasSearchIntent(params("page=2"))).toBe(false);
  });

  it("is true for a term", () => {
    expect(hasSearchIntent(params("q=dune"))).toBe(true);
  });

  it("is true for an explicit order with no term", () => {
    expect(hasSearchIntent(params("order=Popular"))).toBe(true);
  });

  it("is true for a facet", () => {
    expect(hasSearchIntent(params("genre=scifi"))).toBe(true);
  });

  it("is true for an explicit category", () => {
    expect(hasSearchIntent(params("category=Books"))).toBe(true);
  });

  it("is false when every value is empty", () => {
    expect(hasSearchIntent(params("q=&genre=&order="))).toBe(false);
  });
});

/**
 * Regression: the `/search` page received `searchParams` as Next.js delivers
 * it — a plain record with arrays for repeated params — and passed it straight
 * to these helpers. The page threw `a.get is not a function` at runtime, which
 * neither typecheck nor these unit tests caught.
 */
describe("Next.js searchParams shape", () => {
  type SearchParamsInput = Record<string, string | string[] | undefined>;

  function toSearchParams(input: SearchParamsInput): URLSearchParams {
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
   * Rebuilds the record Next.js delivers: repeated params collapse into an
   * array, single values stay scalars, absent params are dropped.
   */
  function nextParams(query: string): SearchParamsInput {
    const params = new URLSearchParams(query);
    const input: SearchParamsInput = {};
    for (const key of new Set(params.keys())) {
      const values = params.getAll(key);
      input[key] = values.length > 1 ? values : values[0];
    }
    return input;
  }

  it("converts a simple record", () => {
    const parsed = parseSearchParams(toSearchParams({ q: "dune" }));
    expect(parsed.query).toBe("dune");
  });

  it("preserves a repeated param that arrived as an array", () => {
    const parsed = parseSearchParams(toSearchParams({ genre: ["a", "b"] }));
    expect(parsed.genreValues).toEqual(["a", "b"]);
  });

  it("matches parsing the equivalent query string", () => {
    expect(
      parseSearchParams(toSearchParams(nextParams("q=dune&genre=a&genre=b"))),
    ).toEqual(parseSearchParams(params("q=dune&genre=a&genre=b")));
  });

  it("detects intent from a converted record", () => {
    expect(hasSearchIntent(toSearchParams(nextParams("q=dune")))).toBe(true);
    expect(hasSearchIntent(toSearchParams(nextParams("")))).toBe(false);
    expect(hasSearchIntent(toSearchParams(nextParams("page=2")))).toBe(false);
  });

  it("skips undefined values", () => {
    const parsed = parseSearchParams(
      toSearchParams({ q: "dune", category: undefined }),
    );
    expect(parsed.category).toBe("All");
  });
});
