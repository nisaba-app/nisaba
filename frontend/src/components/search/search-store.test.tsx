// @vitest-environment jsdom
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchSearch } from "@/lib/fetch";
import {
  SEARCH_DEBOUNCE_MS,
  SearchProvider,
  useSearchStore,
} from "./search-store";

vi.mock("next/navigation", () => ({
  usePathname: () => currentPath,
  useSearchParams: () => new URLSearchParams(currentSearch),
}));

vi.mock("@/lib/fetch", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/fetch")>()),
  fetchSearch: vi.fn(),
}));

const fetchSearchMock = vi.mocked(fetchSearch);

/** The router state the mocked navigation hooks report. */
let currentPath = "/";
let currentSearch = "";

let root: Root | null = null;
let container: HTMLElement | null = null;

const act = React.act;

interface Snapshot {
  query: string;
  filters: {
    category: string;
    order: string;
    domainValues: string[];
    genreValues: string[];
    topicValues: string[];
  };
  currentArgs: {
    query: string;
    category: string;
    order: string;
    domainValues: string[];
    genreValues: string[];
    topicValues: string[];
  };
  filterActive: boolean;
  dropdownOpen: boolean;
}

/**
 * The provider's whole visible state, published as JSON plus the two actions
 * the tests need. A rendered probe rather than a captured store object: the
 * lint rules rightly object to a component reassigning a module-level binding.
 */
function Probe() {
  const {
    query,
    filters,
    currentArgs,
    filterActive,
    dropdownOpen,
    setQuery,
    updateFilter,
  } = useSearchStore();
  return (
    <div>
      <span data-testid="snapshot">
        {JSON.stringify({
          query,
          filters,
          currentArgs,
          filterActive,
          dropdownOpen,
        } satisfies Snapshot)}
      </span>
      <button
        data-testid="type-dune"
        onClick={() => setQuery("dune")}
        type="button"
      />
      <button
        data-testid="type-arrakis"
        onClick={() => setQuery("arrakis")}
        type="button"
      />
      <button
        data-testid="add-space"
        onClick={() => updateFilter("genreValues", ["space"])}
        type="button"
      />
    </div>
  );
}

function tree() {
  return (
    <SearchProvider>
      <Probe />
    </SearchProvider>
  );
}

function mount() {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root?.render(tree()));
}

function snapshot(): Snapshot {
  const text = container?.querySelector(
    '[data-testid="snapshot"]',
  )?.textContent;
  if (!text) throw new Error("probe is not mounted");
  return JSON.parse(text) as Snapshot;
}

function click(testId: string) {
  const button = container?.querySelector(`[data-testid="${testId}"]`);
  if (!button) throw new Error(`no control ${testId}`);
  act(() => {
    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
}

/** Re-renders the provider the way a client-side navigation would. */
async function navigate(path: string, search: string) {
  currentPath = path;
  currentSearch = search;
  await act(async () => {
    root?.render(tree());
  });
}

/** Lets mount effects settle, then lets the debounce elapse. */
async function settle() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS);
  });
}

function lastRequest(): URLSearchParams {
  const calls = fetchSearchMock.mock.calls;
  if (calls.length === 0) throw new Error("no request was made");
  return calls[calls.length - 1][0];
}

beforeEach(() => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  vi.useFakeTimers();
  currentPath = "/";
  currentSearch = "";
  fetchSearchMock.mockReset();
  fetchSearchMock.mockResolvedValue({
    data: { books: [], agents: [], users: [] },
    meta: { books: null, agents: null, users: null },
  });
});

afterEach(async () => {
  await act(async () => root?.unmount());
  container?.remove();
  root = null;
  container = null;
  vi.useRealTimers();
});

describe("adopting the URL on the results route", () => {
  it("takes the query and every filter off the query string", async () => {
    currentPath = "/search";
    currentSearch =
      "q=dune&category=Books&order=Alphabetical&domain=fantasy&genre=scifi&genre=space&topic=war";

    mount();
    await settle();

    expect(snapshot().currentArgs).toEqual({
      query: "dune",
      category: "Books",
      order: "Alphabetical",
      domainValues: ["fantasy"],
      genreValues: ["scifi", "space"],
      topicValues: ["war"],
    });
  });

  it("asks the API for exactly what the URL describes", async () => {
    currentPath = "/search";
    currentSearch = "q=dune&category=Books&genre=scifi";

    mount();
    await settle();

    expect(fetchSearchMock).toHaveBeenCalledTimes(1);
    const params = lastRequest();
    expect(params.get("q")).toBe("dune");
    expect(params.get("category")).toBe("Books");
    expect(params.getAll("genre")).toEqual(["scifi"]);
  });

  it("leaves the paging params to the page that owns them", async () => {
    currentPath = "/search";
    currentSearch = "q=dune&category=Books&page=3&pageSize=20";

    mount();
    await settle();

    expect(lastRequest().get("page")).toBeNull();
    expect(lastRequest().get("pageSize")).toBeNull();
  });

  it("rehydrates on the next history entry", async () => {
    currentPath = "/search";
    currentSearch = "q=dune&category=Books";

    mount();
    await settle();
    expect(snapshot().currentArgs.category).toBe("Books");

    await navigate("/search", "q=dune&category=Authors&order=Popular");
    await settle();

    expect(snapshot().currentArgs).toEqual({
      query: "dune",
      category: "Authors",
      order: "Popular",
      domainValues: [],
      genreValues: [],
      topicValues: [],
    });
  });

  it("does not refetch when the URL only restates the state it already has", async () => {
    currentPath = "/search";
    currentSearch = "q=dune&category=Books&genre=scifi";

    mount();
    await settle();
    expect(fetchSearchMock).toHaveBeenCalledTimes(1);

    // Submitting pushes the very same search, so the adoption it triggers must
    // leave the fetch effect's inputs — `filters` above all — untouched.
    await navigate("/search", "q=dune&category=Books&genre=scifi");
    await settle();

    expect(fetchSearchMock).toHaveBeenCalledTimes(1);
  });

  it("does not spend a request on a state the debounce has already made stale", async () => {
    currentPath = "/search";
    currentSearch = "";

    mount();
    await settle();
    expect(fetchSearchMock).not.toHaveBeenCalled();

    click("type-dune");
    click("add-space");
    // The query is still behind the debounce; asking now would fetch a
    // filter-only search that the next tick throws away.
    expect(fetchSearchMock).not.toHaveBeenCalled();

    await settle();

    expect(fetchSearchMock).toHaveBeenCalledTimes(1);
    expect(lastRequest().get("q")).toBe("dune");
    expect(lastRequest().getAll("genre")).toEqual(["space"]);
  });

  it("keeps edits the user has not submitted yet", async () => {
    currentPath = "/search";
    currentSearch = "q=dune&category=Books";

    mount();
    await settle();

    click("add-space");
    // A re-render with the URL untouched must not undo the draft.
    await act(async () => {
      root?.render(tree());
    });

    expect(snapshot().filters.genreValues).toEqual(["space"]);
  });

  it("leaves the overlay closed", async () => {
    currentPath = "/search";
    currentSearch = "q=dune&category=Books&genre=scifi";

    mount();
    await settle();

    const state = snapshot();
    expect(state.filterActive).toBe(false);
    expect(state.dropdownOpen).toBe(false);
  });
});

describe("query strings elsewhere", () => {
  it("leaves the search alone off the results route", async () => {
    currentPath = "/books";
    currentSearch = "genre=scifi&page=2";

    mount();
    await settle();

    expect(snapshot().currentArgs).toEqual({
      query: "",
      category: "All",
      order: "Relevance",
      domainValues: [],
      genreValues: [],
      topicValues: [],
    });
    expect(fetchSearchMock).not.toHaveBeenCalled();
  });

  it("does not adopt the results route's params once navigated away", async () => {
    currentPath = "/search";
    currentSearch = "q=dune&category=Books";

    mount();
    await settle();

    await navigate("/books", "genre=scifi");
    await settle();

    const state = snapshot();
    expect(state.currentArgs.query).toBe("dune");
    expect(state.filters.genreValues).toEqual([]);
  });

  // The away leg must not freeze the memo. Returning to the same URL has to
  // adopt again, or the overlay keeps a draft the page was not rendered from.
  it("adopts again on returning to the results route", async () => {
    currentPath = "/search";
    currentSearch = "q=dune&category=Books";

    mount();
    await settle();

    click("type-arrakis");
    expect(snapshot().query).toBe("arrakis");

    await navigate("/books", "genre=scifi");
    await settle();
    await navigate("/search", "q=dune&category=Books");
    await settle();

    expect(snapshot().currentArgs).toEqual({
      query: "dune",
      category: "Books",
      order: "Relevance",
      domainValues: [],
      genreValues: [],
      topicValues: [],
    });
  });
});
