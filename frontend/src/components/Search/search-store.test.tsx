// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchSearch } from "@/lib/fetch";
import {
  SEARCH_DEBOUNCE_MS,
  SearchProvider,
  useSearchStore,
  type SearchStore,
} from "./search-store";

vi.mock("next/navigation", () => ({
  usePathname: () => currentPath,
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(currentSearch),
}));

vi.mock("@/lib/fetch", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/fetch")>()),
  fetchSearch: vi.fn(),
}));

const fetchSearchMock = vi.mocked(fetchSearch);
let currentPath = "/";
let currentSearch = "";

type Snapshot = Pick<SearchStore, "query" | "filters" | "currentArgs">;

/** Publishes the store so tests interact with the DOM, not a captured object. */
function Probe() {
  const { query, filters, currentArgs, setQuery, updateFilter, dropdownOpen } =
    useSearchStore();
  return (
    <div>
      <span data-testid="snapshot">
        {JSON.stringify({ query, filters, currentArgs } satisfies Snapshot)}
      </span>
      <span data-testid="panel">{dropdownOpen ? "open" : "closed"}</span>
      <div data-search-root="">
        <button data-testid="inside-search" type="button" />
      </div>
      <div data-base-ui-portal="">
        <button data-testid="inside-portal" type="button" />
      </div>
      <button data-testid="outside-search" type="button" />
      <button
        data-testid="type-dune"
        type="button"
        onClick={() => setQuery("dune")}
      />
      <button
        data-testid="type-arrakis"
        type="button"
        onClick={() => setQuery("arrakis")}
      />
      <button
        data-testid="add-space"
        type="button"
        onClick={() => updateFilter("genreValues", ["space"])}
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

let view: ReturnType<typeof render>;

function mount() {
  view = render(tree());
}

function panel(): string {
  return screen.getByTestId("panel").textContent ?? "";
}

function snapshot(): Snapshot {
  const text = screen.getByTestId("snapshot").textContent;
  if (!text) throw new Error("probe is not mounted");
  return JSON.parse(text) as Snapshot;
}

function click(testId: string) {
  fireEvent.click(screen.getByTestId(testId));
}

async function navigate(path: string, search: string) {
  currentPath = path;
  currentSearch = search;
  await act(async () => {
    view.rerender(tree());
  });
}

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

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("search store", () => {
  it("adopts the search URL and requests exactly that search", async () => {
    currentPath = "/search";
    currentSearch =
      "q=dune&category=Books&order=Alphabetical&domain=fantasy&genre=scifi&genre=space&topic=war&page=3&pageSize=20";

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
    expect(fetchSearchMock).toHaveBeenCalledTimes(1);
    const params = lastRequest();
    expect(params.get("q")).toBe("dune");
    expect(params.get("category")).toBe("Books");
    expect(params.getAll("genre")).toEqual(["scifi", "space"]);
    expect(params.has("page")).toBe(false);
    expect(params.has("pageSize")).toBe(false);
  });

  it("rehydrates on the next history entry without repeating an identical search", async () => {
    currentPath = "/search";
    currentSearch = "q=dune&category=Books";

    mount();
    await settle();
    expect(fetchSearchMock).toHaveBeenCalledTimes(1);

    await navigate("/search", currentSearch);
    await settle();
    expect(fetchSearchMock).toHaveBeenCalledTimes(1);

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
    expect(fetchSearchMock).toHaveBeenCalledTimes(2);
  });

  it("debounces edits and does not request a non-searchable query", async () => {
    currentPath = "/search";
    currentSearch = "";

    mount();
    await settle();
    expect(fetchSearchMock).not.toHaveBeenCalled();

    click("type-dune");
    click("add-space");
    expect(fetchSearchMock).not.toHaveBeenCalled();

    await settle();
    expect(fetchSearchMock).toHaveBeenCalledTimes(1);
    expect(lastRequest().get("q")).toBe("dune");
    expect(lastRequest().getAll("genre")).toEqual(["space"]);
  });

  it("keeps an unsubmitted edit when the URL is unchanged", async () => {
    currentPath = "/search";
    currentSearch = "q=dune&category=Books";

    mount();
    await settle();
    click("add-space");
    await act(async () => {
      view.rerender(tree());
    });

    expect(snapshot().filters.genreValues).toEqual(["space"]);
  });

  it("closes the dropdown when focus leaves the search root, but not before", async () => {
    mount();
    await settle();

    click("type-dune");
    expect(panel()).toBe("open");

    fireEvent.focusIn(screen.getByTestId("inside-search"));
    expect(panel()).toBe("open");
    fireEvent.focusIn(screen.getByTestId("inside-portal"));
    expect(panel()).toBe("open");

    fireEvent.focusIn(screen.getByTestId("outside-search"));
    expect(panel()).toBe("closed");
  });

  it("ignores other routes' query strings and re-adopts on return", async () => {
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

    click("type-arrakis");
    await navigate("/books", "genre=scifi");
    await settle();
    expect(snapshot().query).toBe("arrakis");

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
