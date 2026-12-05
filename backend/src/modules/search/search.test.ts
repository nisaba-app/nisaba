// -----------------------------------------------------------------------------
// Search Service Tests
//
// Covers the translation layer: the flat URL vocabulary -> per-entity field
// names, order resolution, pagination rules, bucket folding, redaction, and
// bucket-level failure isolation.
//
// The query builders are mocked so the suite runs without a database. What is
// under test is the mapping, not the SQL — that stays with the integration
// suite in `backend/tests/`.
// -----------------------------------------------------------------------------
import { beforeEach, describe, expect, it, vi } from "vitest";

const searchBooks = vi.fn();
const searchAgents = vi.fn();
const searchUsers = vi.fn();

vi.mock("@/database/queries/book.queries", () => ({
  searchBooks: (...args: unknown[]) => searchBooks(...args),
}));
vi.mock("@/database/queries/agent.queries", () => ({
  searchAgents: (...args: unknown[]) => searchAgents(...args),
}));
vi.mock("@/database/queries/user.queries", () => ({
  searchUsers: (...args: unknown[]) => searchUsers(...args),
}));

const { executeSearch, normalizeSearchParams, buildEntityQuery } =
  await import("./search.service");
const {
  CATEGORY_FIELD_MAP,
  DEFAULT_PAGESIZE_AGGREGATE,
  DEFAULT_PAGESIZE_SINGLE,
  POPULAR_SORT_COLUMN,
  ENTITY_CATEGORIES,
  translateOrder,
} = await import("./search.constants");
const { SearchQueryParamsSchema } = await import("./search.validation-schema");

type Meta = {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

function meta(overrides: Partial<Meta> = {}): Meta {
  return {
    total: 1,
    page: 1,
    pageSize: 10,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
    ...overrides,
  };
}

function ok(rows: Record<string, unknown>[], m: Partial<Meta> = {}) {
  return { data: rows, meta: meta(m) };
}

const EMPTY: Meta = {
  total: 0,
  page: 1,
  pageSize: 10,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

/**
 * Filter keys that exist in no entity's field map. `searchEntities` throws on
 * these (`search-engine.ts:203-205`), which reaches the client as a 500, so
 * the aggregator must never emit one.
 */
const REJECTABLE_KEYS = [
  "q",
  "category",
  "order",
  "page",
  "pageSize",
  "titlefuzzy",
];

/**
 * Query params as they arrive over the wire: strings, and pre-coercion. Used to
 * prove the service does not depend on its caller having run the schema.
 */
function raw(input: Record<string, unknown>) {
  return input as never;
}

beforeEach(() => {
  vi.clearAllMocks();
  searchBooks.mockResolvedValue(ok([]));
  searchAgents.mockResolvedValue(ok([]));
  searchUsers.mockResolvedValue(ok([]));
});

// -----------------------------------------------------------------------------
// Schema
// -----------------------------------------------------------------------------

describe("SearchQueryParamsSchema", () => {
  it("accepts the canonical vocabulary", () => {
    const parsed = SearchQueryParamsSchema.safeParse({
      q: "dune",
      category: "Books",
      order: "Alphabetical",
      genre: ["scifi", "space"],
      page: "2",
      pageSize: "20",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.page).toBe(2);
      expect(parsed.data.pageSize).toBe(20);
      expect(parsed.data.genre).toEqual(["scifi", "space"]);
    }
  });

  it("accepts repeated facet params as an array", () => {
    const parsed = SearchQueryParamsSchema.safeParse({
      domain: ["a", "b"],
      topic: "c",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects an unknown category", () => {
    expect(
      SearchQueryParamsSchema.safeParse({ category: "Novels" }).success,
    ).toBe(false);
  });

  it("rejects an unknown order", () => {
    expect(SearchQueryParamsSchema.safeParse({ order: "Random" }).success).toBe(
      false,
    );
  });

  it("rejects pageSize above the schema maximum", () => {
    expect(SearchQueryParamsSchema.safeParse({ pageSize: "51" }).success).toBe(
      false,
    );
  });

  it("rejects pageSize below the minimum", () => {
    expect(SearchQueryParamsSchema.safeParse({ pageSize: "0" }).success).toBe(
      false,
    );
  });

  it("rejects page below 1", () => {
    expect(SearchQueryParamsSchema.safeParse({ page: "0" }).success).toBe(
      false,
    );
  });

  // Non-strict by design: unknown keys are dropped rather than rejected, so a
  // stale link cannot fail the whole request. They are never forwarded.
  it("drops unknown keys instead of rejecting them", () => {
    const parsed = SearchQueryParamsSchema.safeParse({
      q: "dune",
      nonsense: "value",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data).not.toHaveProperty("nonsense");
  });
});

// -----------------------------------------------------------------------------
// Order translation
// -----------------------------------------------------------------------------

describe("translateOrder", () => {
  it("leaves relevance to the engine", () => {
    expect(translateOrder("Relevance", "Books")).toEqual({});
    expect(translateOrder("Relevance", "Authors")).toEqual({});
    expect(translateOrder("Relevance", "Users")).toEqual({});
  });

  it("sorts alphabetically on each entity's own term column", () => {
    expect(translateOrder("Alphabetical", "Books")).toEqual({
      by: "title",
      dir: "asc",
    });
    expect(translateOrder("Alphabetical", "Authors")).toEqual({
      by: "name",
      dir: "asc",
    });
    expect(translateOrder("Alphabetical", "Users")).toEqual({
      by: "fullName",
      dir: "asc",
    });
  });

  it("maps Popular onto the download-count column for books", () => {
    expect(translateOrder("Popular", "Books")).toEqual({
      by: POPULAR_SORT_COLUMN,
      dir: "desc",
    });
  });

  it("degrades Popular to relevance where there is no popularity signal", () => {
    expect(translateOrder("Popular", "Authors")).toEqual({});
    expect(translateOrder("Popular", "Users")).toEqual({});
  });
});

// -----------------------------------------------------------------------------
// Normalization and legacy aliases
// -----------------------------------------------------------------------------

describe("normalizeSearchParams", () => {
  it("defaults to the aggregate category and relevance order", () => {
    const { request, legacyUsed } = normalizeSearchParams({});
    expect(request.category).toBe("All");
    expect(request.order).toBe("Relevance");
    expect(request.domain).toEqual([]);
    expect(legacyUsed).toEqual([]);
  });

  it("keeps the canonical term and facets untouched", () => {
    const { request, legacyUsed } = normalizeSearchParams({
      q: "dune",
      genre: ["scifi"],
      domain: "fiction",
      category: "Books",
    });
    expect(request.q).toBe("dune");
    expect(request.genre).toEqual(["scifi"]);
    expect(request.domain).toEqual(["fiction"]);
    expect(legacyUsed).toEqual([]);
  });

  it("treats numeric topic values as IDs", () => {
    const { request, legacyUsed } = normalizeSearchParams({
      topic: ["22", "843"],
    });
    expect(request.topicId).toEqual([22, 843]);
    expect(request.topic).toEqual([]);
    expect(legacyUsed).toEqual([]);
  });

  it("keeps non-numeric topic values as legacy names", () => {
    const { request, legacyUsed } = normalizeSearchParams({
      topic: ["History"],
    });
    expect(request.topicId).toEqual([]);
    expect(request.topic).toEqual(["History"]);
    expect(legacyUsed).toContain("topic(name)");
  });

  it("splits mixed topic IDs and legacy names without dropping either", () => {
    const { request, legacyUsed } = normalizeSearchParams({
      topic: ["22", "History"],
    });
    expect(request.topicId).toEqual([22]);
    expect(request.topic).toEqual(["History"]);
    expect(legacyUsed).toContain("topic(name)");
  });

  it.each(["0", "-3", "1.5", "abc", "2147483648"])(
    "leaves the non-ID topic value %s in the legacy name facet",
    (value) => {
      const { request } = normalizeSearchParams({ topic: [value] });
      expect(request.topicId).toEqual([]);
      expect(request.topic).toEqual([value]);
    },
  );

  it.each([
    ["title", "title"],
    ["name", "name"],
    ["fullName", "fullName"],
  ])("honours the legacy term alias %s", (alias) => {
    const { request, legacyUsed } = normalizeSearchParams(
      raw({ [alias]: "dune" }),
    );
    expect(request.q).toBe("dune");
    expect(legacyUsed).toContain(alias);
  });

  it("prefers the canonical term over any legacy alias", () => {
    const { request, legacyUsed } = normalizeSearchParams({
      q: "canonical",
      title: "legacy",
    });
    expect(request.q).toBe("canonical");
    expect(legacyUsed).toEqual([]);
  });

  it.each([
    ["domains", "domain"],
    ["genres", "genre"],
    ["topics", "topic"],
  ])("honours the legacy facet alias %s", (alias, target) => {
    const { request, legacyUsed } = normalizeSearchParams(
      raw({ [alias]: ["a", "b"] }),
    );
    expect(request[target as "domain"]).toEqual(["a", "b"]);
    expect(legacyUsed).toContain(alias);
  });

  it("prefers the canonical facet over any legacy alias", () => {
    const { request, legacyUsed } = normalizeSearchParams({
      genre: ["canonical"],
      genres: ["legacy"],
    });
    expect(request.genre).toEqual(["canonical"]);
    expect(legacyUsed).toEqual([]);
  });

  it("translates the old popular-rail link into order=Popular", () => {
    const { request, legacyUsed } = normalizeSearchParams({
      by: POPULAR_SORT_COLUMN,
      dir: "desc",
    });
    expect(request.order).toBe("Popular");
    expect(legacyUsed).toContain("by");
  });

  it("records but ignores a by value that has no flat equivalent", () => {
    const { request, legacyUsed } = normalizeSearchParams({
      by: "viewCount",
      dir: "asc",
    });
    expect(request.order).toBe("Relevance");
    expect(legacyUsed).toContain("by");
  });

  it("does not translate a non-desc popular column", () => {
    const { request } = normalizeSearchParams({
      by: POPULAR_SORT_COLUMN,
      dir: "asc",
    });
    expect(request.order).toBe("Relevance");
  });

  it("prefers an explicit order over the legacy by/dir pair", () => {
    const { request, legacyUsed } = normalizeSearchParams({
      order: "Alphabetical",
      by: POPULAR_SORT_COLUMN,
      dir: "desc",
    });
    expect(request.order).toBe("Alphabetical");
    expect(legacyUsed).toEqual([]);
  });

  it("drops empty facet values", () => {
    const { request } = normalizeSearchParams({
      genre: ["", "scifi", ""],
    });
    expect(request.genre).toEqual(["scifi"]);
  });
});

// -----------------------------------------------------------------------------
// Per-entity query building
// -----------------------------------------------------------------------------

describe("buildEntityQuery", () => {
  const base = normalizeSearchParams({ q: "dune" }).request;

  it("maps the term onto each entity's own column", () => {
    expect(buildEntityQuery("Books", base).filters).toEqual({ title: "dune" });
    expect(buildEntityQuery("Authors", base).filters).toEqual({ name: "dune" });
    expect(buildEntityQuery("Users", base).filters).toEqual({
      fullName: "dune",
    });
  });

  it("translates the singular facet names books and agents disagree on", () => {
    const { request } = normalizeSearchParams({
      domain: "fiction",
      genre: "scifi",
      topic: "space",
    });
    expect(buildEntityQuery("Books", request).filters).toMatchObject({
      domains: ["fiction"],
      genres: ["scifi"],
      topics: ["space"],
    });
    expect(buildEntityQuery("Authors", request).filters).toMatchObject({
      domain: ["fiction"],
      genres: ["scifi"],
      topic: ["space"],
    });
  });

  it("maps numeric topic IDs onto each entity's topicIds field", () => {
    const { request } = normalizeSearchParams({ topic: ["22", "843"] });
    expect(buildEntityQuery("Books", request).filters).toEqual({
      topicIds: [22, 843],
    });
    expect(buildEntityQuery("Authors", request).filters).toEqual({
      topicIds: [22, 843],
    });
    expect(buildEntityQuery("Users", request).filters).toEqual({});
  });

  it("keeps the legacy topic name mapping while the window is open", () => {
    const { request } = normalizeSearchParams({ topic: "History" });
    expect(buildEntityQuery("Books", request).filters).toEqual({
      topics: ["History"],
    });
    expect(buildEntityQuery("Authors", request).filters).toEqual({
      topic: ["History"],
    });
  });

  it("omits facets an entity does not support", () => {
    const { request } = normalizeSearchParams({
      domain: "fiction",
      genre: "scifi",
      topic: "space",
    });
    expect(buildEntityQuery("Users", request).filters).toEqual({});
  });

  it("filters books by author through the agent relation", () => {
    const { request } = normalizeSearchParams({ author: "Charles Dickens" });
    expect(buildEntityQuery("Books", request).filters).toEqual({
      agents: ["Charles Dickens"],
    });
    expect(buildEntityQuery("Authors", request).filters).toEqual({});
    expect(buildEntityQuery("Users", request).filters).toEqual({});
  });

  it("omits an empty term rather than filtering on a blank string", () => {
    const { request } = normalizeSearchParams({});
    expect(buildEntityQuery("Books", request).filters).toEqual({});
  });

  it("only forwards keys the entity's field map declares", () => {
    const { request } = normalizeSearchParams({
      q: "dune",
      domain: "fiction",
      genre: "scifi",
      topic: "space",
    });
    for (const category of ENTITY_CATEGORIES) {
      const map = CATEGORY_FIELD_MAP[category];
      const allowed = new Set(
        [map.term, map.domain, map.genre, map.topic, map.topicId].filter(
          (key): key is string => key !== null,
        ),
      );
      for (const key of Object.keys(
        buildEntityQuery(category, request).filters,
      )) {
        expect(allowed.has(key)).toBe(true);
      }
    }
  });

  it("never forwards a key the engine would reject as unknown", () => {
    const { request } = normalizeSearchParams({
      q: "dune",
      domain: "fiction",
      genre: "scifi",
      topic: "space",
    });
    for (const category of ENTITY_CATEGORIES) {
      for (const key of Object.keys(
        buildEntityQuery(category, request).filters,
      )) {
        expect(REJECTABLE_KEYS).not.toContain(key);
      }
    }
  });

  it("uses the single-category page size by default", () => {
    const { request } = normalizeSearchParams({
      q: "dune",
      category: "Books",
    });
    expect(buildEntityQuery("Books", request).pagination).toMatchObject({
      pageSize: DEFAULT_PAGESIZE_SINGLE,
    });
  });

  it("caps each bucket in the aggregate panel and pins the page", () => {
    const { request } = normalizeSearchParams(raw({ q: "dune", page: "4" }));
    expect(request.category).toBe("All");
    expect(buildEntityQuery("Books", request).pagination).toMatchObject({
      page: 1,
      pageSize: DEFAULT_PAGESIZE_AGGREGATE,
    });
  });

  it("advances the page for a single category", () => {
    const { request } = normalizeSearchParams({
      q: "dune",
      category: "Books",
      page: 3,
    });
    expect(buildEntityQuery("Books", request).pagination).toMatchObject({
      page: 3,
    });
  });

  it("coerces numeric query params that reach it uncoerced", () => {
    // The schema coerces, but the service must not depend on its caller.
    const { request } = normalizeSearchParams(
      raw({
        q: "dune",
        category: "Books",
        page: "4",
        pageSize: "15",
      }),
    );
    expect(request.page).toBe(4);
    expect(request.pageSize).toBe(15);
    expect(buildEntityQuery("Books", request).pagination).toMatchObject({
      page: 4,
      pageSize: 15,
    });
  });

  it("ignores an unparseable page rather than forwarding NaN", () => {
    const { request } = normalizeSearchParams(
      raw({ q: "dune", page: "not-a-number" }),
    );
    expect(request.page).toBeUndefined();
  });

  it("honours an explicit pageSize in both modes", () => {
    const single = normalizeSearchParams({
      q: "dune",
      category: "Books",
      pageSize: 25,
    }).request;
    expect(buildEntityQuery("Books", single).pagination).toMatchObject({
      pageSize: 25,
    });

    const aggregate = normalizeSearchParams({
      q: "dune",
      pageSize: 25,
    }).request;
    expect(buildEntityQuery("Books", aggregate).pagination).toMatchObject({
      pageSize: 25,
    });
  });

  it("carries the resolved sort into the query", () => {
    const { request } = normalizeSearchParams({
      q: "dune",
      category: "Books",
      order: "Alphabetical",
    });
    expect(buildEntityQuery("Books", request).sort).toEqual({
      by: "title",
      dir: "asc",
    });
  });
});

// -----------------------------------------------------------------------------
// Envelope assembly
// -----------------------------------------------------------------------------

describe("executeSearch", () => {
  it("queries only the selected category and leaves the rest empty", async () => {
    searchBooks.mockResolvedValue(ok([{ id: 1, title: "Dune" }]));
    const { request } = normalizeSearchParams({ q: "dune", category: "Books" });
    const { data, meta: resultMeta } = await executeSearch(request);

    expect(searchBooks).toHaveBeenCalledTimes(1);
    expect(searchAgents).not.toHaveBeenCalled();
    expect(searchUsers).not.toHaveBeenCalled();

    expect(data.books).toHaveLength(1);
    expect(data.agents).toEqual([]);
    expect(data.users).toEqual([]);
    expect(resultMeta.books).not.toBeNull();
    expect(resultMeta.agents).toBeNull();
    expect(resultMeta.users).toBeNull();
  });

  it("fans out to all three buckets in the aggregate panel", async () => {
    const { request } = normalizeSearchParams({ q: "dune" });
    await executeSearch(request);

    expect(searchBooks).toHaveBeenCalledTimes(1);
    expect(searchAgents).toHaveBeenCalledTimes(1);
    expect(searchUsers).toHaveBeenCalledTimes(1);
  });

  it("routes each category into its own bucket", async () => {
    searchBooks.mockResolvedValue(ok([{ id: 1 }]));
    searchAgents.mockResolvedValue(ok([{ id: 2 }]));
    searchUsers.mockResolvedValue(ok([{ id: "u1" }]));
    const { request } = normalizeSearchParams({ q: "x" });
    const { data } = await executeSearch(request);

    expect(data.books).toHaveLength(1);
    expect(data.agents).toHaveLength(1);
    expect(data.users).toHaveLength(1);
  });

  it("returns one shape regardless of category", async () => {
    for (const category of ["All", "Books", "Authors", "Users"] as const) {
      const { request } = normalizeSearchParams({ q: "x", category });
      const result = await executeSearch(request);
      expect(Object.keys(result.data).sort()).toEqual([
        "agents",
        "books",
        "users",
      ]);
      expect(Object.keys(result.meta).sort()).toEqual([
        "agents",
        "books",
        "users",
      ]);
    }
  });

  it("always returns an array for every bucket, even when unsearched", async () => {
    const { request } = normalizeSearchParams({ q: "x", category: "Authors" });
    const { data } = await executeSearch(request);
    expect(Array.isArray(data.books)).toBe(true);
    expect(Array.isArray(data.agents)).toBe(true);
    expect(Array.isArray(data.users)).toBe(true);
  });

  it("carries per-bucket meta through to the caller", async () => {
    searchBooks.mockResolvedValue(ok([], { total: 812, pageSize: 10 }));
    searchAgents.mockResolvedValue(ok([], { total: 4, pageSize: 10 }));
    searchUsers.mockResolvedValue(ok([], { total: 0, pageSize: 10 }));
    const { request } = normalizeSearchParams({ q: "x" });
    const { meta: resultMeta } = await executeSearch(request);

    expect(resultMeta.books?.total).toBe(812);
    expect(resultMeta.agents?.total).toBe(4);
    expect(resultMeta.users?.total).toBe(0);
  });

  it("redacts sensitive fields from the users bucket", async () => {
    searchUsers.mockResolvedValue(
      ok([
        {
          id: "u1",
          fullName: "Ada Lovelace",
          role: "user",
          email: "ada@example.com",
          emailVerified: true,
          banned: false,
          banReason: null,
          banExpires: null,
        },
      ]),
    );
    const { request } = normalizeSearchParams({ q: "ada" });
    const { data } = await executeSearch(request);

    expect(data.users).toHaveLength(1);
    expect(data.users[0]).toMatchObject({
      id: "u1",
      fullName: "Ada Lovelace",
    });
    for (const field of [
      "email",
      "emailVerified",
      "banned",
      "banReason",
      "banExpires",
    ]) {
      expect(data.users[0]).not.toHaveProperty(field);
    }
  });

  it("redacts user rows in single-category mode too", async () => {
    searchUsers.mockResolvedValue(ok([{ id: "u1", email: "ada@example.com" }]));
    const { request } = normalizeSearchParams({ q: "ada", category: "Users" });
    const { data } = await executeSearch(request);
    expect(data.users[0]).not.toHaveProperty("email");
  });

  it("does not redact book or agent rows", async () => {
    searchBooks.mockResolvedValue(ok([{ id: 1, licenseStatement: "public" }]));
    searchAgents.mockResolvedValue(ok([{ id: 2, bio: "x" }]));
    const { request } = normalizeSearchParams({ q: "x" });
    const { data } = await executeSearch(request);

    expect(data.books[0]).toHaveProperty("licenseStatement");
    expect(data.agents[0]).toHaveProperty("bio");
  });

  it("degrades a failing bucket to empty instead of failing the response", async () => {
    searchBooks.mockResolvedValue(ok([{ id: 1 }]));
    searchAgents.mockRejectedValue(new Error("agents exploded"));
    searchUsers.mockResolvedValue(ok([{ id: "u1" }]));

    const { request } = normalizeSearchParams({ q: "x" });
    const { data, meta: resultMeta } = await executeSearch(request);

    expect(data.books).toHaveLength(1);
    expect(data.agents).toEqual([]);
    expect(data.users).toHaveLength(1);
    expect(resultMeta.books).not.toBeNull();
    expect(resultMeta.agents).toBeNull();
    expect(resultMeta.users).not.toBeNull();
  });

  it("survives every bucket failing", async () => {
    searchBooks.mockRejectedValue(new Error("boom"));
    searchAgents.mockRejectedValue(new Error("boom"));
    searchUsers.mockRejectedValue(new Error("boom"));

    const { request } = normalizeSearchParams({ q: "x" });
    const { data, meta: resultMeta } = await executeSearch(request);

    expect(data).toEqual({ books: [], agents: [], users: [] });
    expect(resultMeta).toEqual({ books: null, agents: null, users: null });
  });

  it("keeps an empty result distinguishable from a failed one", async () => {
    searchBooks.mockResolvedValue(ok([], { total: 0 }));
    const { request } = normalizeSearchParams({ q: "zzz", category: "Books" });
    const { data, meta: resultMeta } = await executeSearch(request);

    expect(data.books).toEqual([]);
    expect(resultMeta.books).toEqual(EMPTY);
  });
});
