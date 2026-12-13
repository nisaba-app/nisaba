"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { fetchSearch } from "@/lib/fetch";
import { useDebounce } from "@/lib/hooks/use-debounce";
import type { SearchResults } from "@/lib/search/filter-types";
import {
  filtersFromUrlState,
  hasActiveFilters,
  isSearchableQuery,
  normalizeQuery,
  sameFilters,
  type SearchArgs,
  type SearchFilters,
} from "@/lib/search/search-args";
import {
  AGGREGATE_CATEGORY,
  ORDER_RELEVANCE,
  type SearchCategory,
} from "@/lib/search/request-params";
import {
  buildSearchHref,
  buildSearchParams,
  parseSearchParams,
  SEARCH_ROUTE,
  type SearchUrlState,
} from "@/lib/search/url-params";

export const SEARCH_DEBOUNCE_MS = 350;

export const SEARCH_INPUT_SELECTOR = "[data-search-input]";
export const SEARCH_BACKDROP_SELECTOR = "[data-search-backdrop]";
export const SEARCH_ROOT_SELECTOR = "[data-search-root]";
export const SEARCH_PORTAL_SELECTOR = "[data-base-ui-portal]";

/** A request from any surface to put the cursor in the navbar search. */
export const SEARCH_FOCUS_EVENT = "transcendence:search-focus";

export interface SearchFocusDetail {
  category?: SearchCategory;
}

export function requestSearchFocus(category?: SearchCategory): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<SearchFocusDetail>(SEARCH_FOCUS_EVENT, {
      detail: { category },
    }),
  );
}

const EMPTY_RESULTS: SearchResults = {
  data: { books: [], agents: [], users: [] },
  meta: { books: null, agents: null, users: null },
};

const DEFAULT_FILTERS: SearchFilters = {
  category: AGGREGATE_CATEGORY,
  order: ORDER_RELEVANCE,
  domainValues: [],
  genreValues: [],
  topicValues: [],
};

/** The dropdown is dismissed, showing results, or showing filters. */
type Panel = "closed" | "results" | "filters";

export interface SearchStore {
  query: string;
  setQuery: (query: string) => void;
  filters: SearchFilters;
  updateFilter: <K extends keyof SearchFilters>(
    key: K,
    value: SearchFilters[K],
  ) => void;
  filterActive: boolean;
  openFilterPanel: (active: boolean) => void;
  dropdownOpen: boolean;
  showList: boolean;
  activeFilters: boolean;
  loading: boolean;
  results: SearchResults;
  currentArgs: SearchArgs;
  totalResults: number;
  searchVisible: boolean;
  toggleSearch: () => void;
  closeSearch: () => void;
}

const SearchStoreContext = React.createContext<SearchStore | null>(null);

/** Focus the first input that is actually on screen, such as the visible navbar. */
function focusVisibleInput(): boolean {
  const input = Array.from(
    document.querySelectorAll<HTMLInputElement>(SEARCH_INPUT_SELECTOR),
  ).find((candidate) => candidate.getClientRects().length > 0);
  input?.focus();
  return input !== undefined;
}

/** Owns the search state machine for the whole navbar. */
export function SearchProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const adoptedUrlRef = React.useRef<string | null>(null);
  const urlStateRef = React.useRef<SearchUrlState | null>(null);
  const focusPendingRef = React.useRef(false);

  const [query, setQueryState] = React.useState("");
  const [filters, setFilters] = React.useState<SearchFilters>(DEFAULT_FILTERS);
  const [panel, setPanel] = React.useState<Panel>("closed");
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [routePath, setRoutePath] = React.useState(pathname);
  const [settled, setSettled] = React.useState<{
    key: string;
    data: SearchResults;
  } | null>(null);

  const trimmedQuery = normalizeQuery(query);
  const debouncedQuery = useDebounce(trimmedQuery, SEARCH_DEBOUNCE_MS);
  const currentArgs: SearchArgs = { ...filters, query: trimmedQuery };
  const activeFilters = hasActiveFilters(currentArgs);
  const showList = isSearchableQuery(trimmedQuery) || activeFilters;

  const filterActive = panel === "filters";
  const dropdownOpen = panel !== "closed" && (filterActive || showList);
  const searchVisible = searchOpen || dropdownOpen;

  // A response is only shown for the query it was requested with.
  const requestKey = `${debouncedQuery}|${filters.category}|${filters.order}|${filters.domainValues}|${filters.genreValues}|${filters.topicValues}`;
  const resolved = settled?.key === requestKey;
  const loading =
    (isSearchableQuery(debouncedQuery) || activeFilters) && !resolved;
  const results = resolved ? settled.data : EMPTY_RESULTS;
  const totalResults =
    results.data.books.length +
    results.data.agents.length +
    results.data.users.length;

  const revealPanel = () =>
    setPanel((current) => (current === "closed" ? "results" : current));

  const setQuery = (next: string) => {
    revealPanel();
    setQueryState(next);
  };

  const keepUrlInStep = <K extends keyof SearchFilters>(
    key: K,
    value: SearchFilters[K],
  ) => {
    const urlState = urlStateRef.current;
    if (!urlState || !pathname.startsWith(SEARCH_ROUTE)) return;
    // Changing a criterion invalidates the current page.
    const next: SearchUrlState = {
      ...urlState,
      ...filters,
      [key]: value,
      page: undefined,
    };
    router.replace(buildSearchHref(next), { scroll: false });
  };

  const updateFilter = <K extends keyof SearchFilters>(
    key: K,
    value: SearchFilters[K],
  ) => {
    revealPanel();
    setFilters((previous) => ({ ...previous, [key]: value }));
    keepUrlInStep(key, value);
  };

  const openFilterPanel = (active: boolean) =>
    setPanel(active ? "filters" : "results");

  // Stable because the outside-click listener below depends on it.
  const closeSearch = React.useCallback(() => {
    setPanel("closed");
    setSearchOpen(false);
  }, []);

  const toggleSearch = () => {
    if (searchOpen || dropdownOpen) closeSearch();
    else {
      setSearchOpen(true);
      revealPanel();
    }
  };

  /**
   * Takes search state off the URL so a refresh or the back button lands in
   * the search that produced the page instead of an empty one.
   */
  const adoptUrlState = React.useCallback(
    (urlKey: string) => {
      if (!pathname.startsWith(SEARCH_ROUTE)) {
        adoptedUrlRef.current = null;
        urlStateRef.current = null;
        return;
      }
      if (adoptedUrlRef.current === urlKey) return;
      adoptedUrlRef.current = urlKey;

      const urlState = parseSearchParams(new URLSearchParams(urlKey));
      urlStateRef.current = urlState;
      setQueryState(urlState.query);
      // Keep object identity when nothing changed: the fetch effect depends on it.
      setFilters((previous) => {
        const next = filtersFromUrlState(urlState);
        return sameFilters(previous, next) ? previous : next;
      });
    },
    [pathname],
  );

  // Dismissal and focus requests are global to the navbar.
  React.useEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (
        target?.closest?.(SEARCH_ROOT_SELECTOR) ||
        target?.closest?.(SEARCH_BACKDROP_SELECTOR) ||
        target?.closest?.(SEARCH_PORTAL_SELECTOR)
      ) {
        return;
      }
      closeSearch();
    };
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Element | null;
      if (
        target?.closest?.(SEARCH_ROOT_SELECTOR) ||
        target?.closest?.(SEARCH_PORTAL_SELECTOR)
      ) {
        return;
      }
      closeSearch();
    };
    const onFocusRequest = (event: Event) => {
      const { category } =
        (event as CustomEvent<SearchFocusDetail>).detail ?? {};
      setPanel("filters");
      if (category) setFilters((previous) => ({ ...previous, category }));
      // On phone/tablet the input is mounted by the render above.
      focusPendingRef.current = !focusVisibleInput();
    };

    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("focusin", onFocusIn);
    window.addEventListener(SEARCH_FOCUS_EVENT, onFocusRequest);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("focusin", onFocusIn);
      window.removeEventListener(SEARCH_FOCUS_EVENT, onFocusRequest);
    };
  }, [closeSearch]);

  // Retry until an input is visible, including renders from a pending request.
  React.useEffect(() => {
    if (focusPendingRef.current && focusVisibleInput()) {
      focusPendingRef.current = false;
    }
  });

  React.useEffect(() => {
    if (debouncedQuery !== trimmedQuery) return;
    if (!isSearchableQuery(debouncedQuery) && !activeFilters) return;

    const controller = new AbortController();
    const settle = (data: SearchResults) => {
      if (!controller.signal.aborted) setSettled({ key: requestKey, data });
    };
    const params = buildSearchParams({
      ...filters,
      query: debouncedQuery,
      langCodeValues: [],
    });

    fetchSearch(params, { signal: controller.signal })
      .then((response) => settle(response ?? EMPTY_RESULTS))
      .catch(() => settle(EMPTY_RESULTS)); // A real failure ends loading too.

    return () => controller.abort();
  }, [debouncedQuery, trimmedQuery, filters, requestKey, activeFilters]);

  // Close on route changes, including back/forward to a pathname seen before.
  // The query itself is preserved.
  if (routePath !== pathname) {
    setRoutePath(pathname);
    setPanel("closed");
  }

  const store: SearchStore = {
    query,
    setQuery,
    filters,
    updateFilter,
    filterActive,
    openFilterPanel,
    dropdownOpen,
    showList,
    activeFilters,
    loading,
    results,
    currentArgs,
    totalResults,
    searchVisible,
    toggleSearch,
    closeSearch,
  };

  return (
    <SearchStoreContext.Provider value={store}>
      {/* `useSearchParams` opts its subtree out of prerendering, so it stays in
          a component that renders nothing. */}
      <React.Suspense fallback={null}>
        <SearchUrlBridge onUrlChange={adoptUrlState} />
      </React.Suspense>
      {children}
    </SearchStoreContext.Provider>
  );
}

/** Reports the current query string to the store, on mount and on change. */
function SearchUrlBridge({
  onUrlChange,
}: {
  onUrlChange: (urlKey: string) => void;
}) {
  const searchParams = useSearchParams();
  const urlKey = searchParams.toString();
  React.useEffect(() => {
    onUrlChange(urlKey);
  }, [urlKey, onUrlChange]);
  return null;
}

export function useSearchStore(): SearchStore {
  const store = React.useContext(SearchStoreContext);
  if (!store) {
    throw new Error("useSearchStore must be used within a SearchProvider");
  }
  return store;
}
