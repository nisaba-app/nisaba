"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  filtersFromUrlState,
  hasActiveFilters,
  isSearchableQuery,
  normalizeQuery,
  sameFilters,
} from "@/lib/search/search-args";
import {
  AGGREGATE_CATEGORY,
  ORDER_RELEVANCE,
  type SearchCategory,
} from "@/lib/search/request-params";
import {
  buildSearchParams,
  parseSearchParams,
  SEARCH_ROUTE,
} from "@/lib/search/url-params";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { fetchSearch } from "@/lib/fetch";
import type { SearchResults } from "@/lib/search/filter-types";
import type { SearchArgs, SearchFilters } from "@/lib/search/search-args";

export const SEARCH_DEBOUNCE_MS = 350;

/**
 * Marks every element that counts as "inside the search UI".
 *
 * Portalled popups cannot be reached this way. The order-by select already
 * stops `mousedown` on its popup, keeping the press inside.
 */
export const SEARCH_ROOT_SELECTOR = "[data-search-root]";

export const SEARCH_INPUT_SELECTOR = "[data-search-input]";

export const SEARCH_BACKDROP_SELECTOR = "[data-search-backdrop]";

/**
 * A "put the cursor in the navbar search" request.
 * The search is a shared navbar affordance, so any surface may ask for it.
 */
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

const EMPTY_META = { books: null, agents: null, users: null } as const;

const EMPTY_RESULTS: SearchResults = Object.freeze({
  data: Object.freeze({ books: [], agents: [], users: [] }),
  meta: EMPTY_META,
}) as SearchResults;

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

/**
 * Owns the search state machine for the whole navbar.
 */
export function SearchProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const requestIdRef = React.useRef(0);
  const [focusRequest, setFocusRequest] = React.useState(0);
  const focusPendingRef = React.useRef(false);

  // The query string this store has already taken over. `null` until the first
  // adoption, so the initial one always happens.
  const adoptedUrlRef = React.useRef<string | null>(null);

  const [filters, setFilters] = React.useState<SearchFilters>(() => ({
    // The default the URL parser yields for an absent `category`. A user
    // already browsing results is corrected by the adoption below, which reads
    // the category off the URL they actually arrived on.
    category: AGGREGATE_CATEGORY,
    domainValues: [],
    genreValues: [],
    topicValues: [],
    order: ORDER_RELEVANCE,
  }));

  const [query, setQueryState] = React.useState("");
  const [settled, setSettled] = React.useState<{
    key: string;
    data: SearchResults;
  } | null>(null);
  const [filterActive, setFilterActive] = React.useState(false);
  const [manualClose, setManualClose] = React.useState(true);

  // Phone/tablet search behind a toggle button.
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [autoExpanded, setAutoExpanded] = React.useState(false);

  const trimmedQuery = React.useMemo(() => normalizeQuery(query), [query]);
  const debouncedQuery = useDebounce(trimmedQuery, SEARCH_DEBOUNCE_MS);

  const currentArgs = React.useMemo<SearchArgs>(
    () => ({ ...filters, query: trimmedQuery }),
    [trimmedQuery, filters],
  );

  const activeFilters = React.useMemo(
    () => hasActiveFilters(currentArgs),
    [currentArgs],
  );

  const showList = isSearchableQuery(trimmedQuery) || activeFilters;
  const dropdownOpen = !manualClose && (filterActive || showList);

  const filterKey = `${filters.domainValues.join(",")}|${filters.genreValues.join(",")}|${filters.topicValues.join(",")}|${filters.order}`;
  const requestKey = `${debouncedQuery}|${filters.category}|${filterKey}`;
  const settledIsCurrent = settled !== null && settled.key === requestKey;
  const loading =
    (isSearchableQuery(debouncedQuery) || activeFilters) && !settledIsCurrent;
  const results = settledIsCurrent ? settled.data : EMPTY_RESULTS;

  const totalResults =
    results.data.books.length +
    results.data.agents.length +
    results.data.users.length;

  const updateFilter = React.useCallback(
    <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => {
      setManualClose(false);
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const setQuery = React.useCallback((q: string) => {
    setManualClose(false);
    setQueryState(q);
  }, []);

  /**
   * Takes the search state off the URL, so a refresh — or the back button —
   * lands in the navbar search that produced the page instead of an empty one.
   */
  const adoptUrlState = React.useCallback(
    (urlKey: string) => {
      if (!pathname.startsWith(SEARCH_ROUTE)) {
        adoptedUrlRef.current = null;
        return;
      }
      if (adoptedUrlRef.current === urlKey) return;
      adoptedUrlRef.current = urlKey;

      const urlState = parseSearchParams(new URLSearchParams(urlKey));
      setQueryState(urlState.query);
      setFilters((prev) => {
        const next = filtersFromUrlState(urlState);
        // `filters` is a dependency of the fetch effect below, so an equal
        // state must keep its identity or the results are fetched again.
        return sameFilters(prev, next) ? prev : next;
      });
    },
    [pathname],
  );

  const dismiss = React.useCallback(() => {
    setFilterActive(false);
    setManualClose(true);
  }, []);

  const collapsePanel = React.useCallback(() => {
    setSearchOpen(false);
    setAutoExpanded(false);
  }, []);

  const openFilterPanel = React.useCallback((active: boolean) => {
    setManualClose(false);
    setFilterActive(active);
  }, []);

  const closeSearch = React.useCallback(() => {
    dismiss();
    collapsePanel();
  }, [dismiss, collapsePanel]);

  // Outside clicks are resolved once here rather than per `BookSearch`.
  React.useEffect(() => {
    function listener(event: MouseEvent) {
      const target = event.target as Element | null;
      if (target?.closest?.(SEARCH_ROOT_SELECTOR)) return;
      // The backdrop dismisses itself on click, not on press.
      if (target?.closest?.(SEARCH_BACKDROP_SELECTOR)) return;
      closeSearch();
    }
    document.addEventListener("mousedown", listener);
    return () => document.removeEventListener("mousedown", listener);
  }, [closeSearch]);

  // Result clicks land inside the search root, so outside-click detection
  // cannot dismiss them. Close on route change instead; the render-time update
  // also covers back/forward, where the pathname returns to a value already
  // seen. The query itself is preserved.
  const [routePath, setRoutePath] = React.useState(pathname);
  if (routePath !== pathname) {
    setRoutePath(pathname);
    setManualClose(true);
    setFilterActive(false);
  }

  if (dropdownOpen && !searchOpen && !autoExpanded) {
    setAutoExpanded(true);
  } else if (!dropdownOpen && autoExpanded) {
    setAutoExpanded(false);
  }

  const toggleSearch = React.useCallback(() => {
    if (searchOpen || autoExpanded) {
      // Clear the auto-expansion too, or the still-active session re-opens
      // the panel on the next render.
      setSearchOpen(false);
      setAutoExpanded(false);
      setFilterActive(false);
      setManualClose(true);
    } else {
      setSearchOpen(true);
      setManualClose(false);
    }
  }, [searchOpen, autoExpanded]);

  const searchVisible = searchOpen || autoExpanded;

  const focusVisibleInput = React.useCallback(() => {
    for (const input of document.querySelectorAll<HTMLInputElement>(
      SEARCH_INPUT_SELECTOR,
    )) {
      if (input.getClientRects().length === 0) continue;
      input.focus();
      return true;
    }
    return false;
  }, []);

  React.useEffect(() => {
    function onFocusRequest(event: Event) {
      const category = (event as CustomEvent<SearchFocusDetail>).detail
        ?.category;
      focusPendingRef.current = true;
      setFocusRequest((count) => count + 1);
      setManualClose(false);
      setFilterActive(true);
      if (category) {
        setFilters((prev) => ({ ...prev, category }));
      }
    }

    window.addEventListener(SEARCH_FOCUS_EVENT, onFocusRequest);
    return () => window.removeEventListener(SEARCH_FOCUS_EVENT, onFocusRequest);
  }, []);

  React.useEffect(() => {
    if (!focusPendingRef.current) return;
    if (!focusVisibleInput()) return;
    focusPendingRef.current = false;
  }, [focusRequest, focusVisibleInput, searchVisible]);

  React.useEffect(() => {
    if (debouncedQuery !== trimmedQuery) return;
    if (!isSearchableQuery(debouncedQuery) && !activeFilters) return;

    const controller = new AbortController();
    const currentRequestId = ++requestIdRef.current;

    const params = buildSearchParams({
      query: debouncedQuery,
      category: filters.category,
      order: filters.order,
      domainValues: filters.domainValues,
      genreValues: filters.genreValues,
      topicValues: filters.topicValues,
      langCodeValues: [],
    });

    fetchSearch(params, { signal: controller.signal })
      .then((response) => {
        if (
          currentRequestId === requestIdRef.current &&
          !controller.signal.aborted
        ) {
          setSettled({ key: requestKey, data: response ?? EMPTY_RESULTS });
        }
      })
      .catch((error: unknown) => {
        if (
          currentRequestId !== requestIdRef.current ||
          controller.signal.aborted
        ) {
          return;
        }

        const isAbort =
          error instanceof Error
            ? error.name === "AbortError"
            : (error as { name?: unknown })?.name === "AbortError";

        // An abort means a newer request owns the view; leave `settled` stale.
        // A real failure settles empty so the loading state ends.
        if (!isAbort) {
          setSettled({ key: requestKey, data: EMPTY_RESULTS });
        }
      });

    return () => {
      controller.abort();
    };
  }, [debouncedQuery, trimmedQuery, filters, requestKey, activeFilters]);

  const store = React.useMemo<SearchStore>(
    () => ({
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
    }),
    [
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
    ],
  );

  return (
    <SearchStoreContext.Provider value={store}>
      {/* `useSearchParams` opts its subtree out of prerendering, so it is
          confined to a component that renders nothing. The boundary keeps that
          opt-out from reaching the navbar's own markup. */}
      <React.Suspense fallback={null}>
        <SearchUrlBridge onUrlChange={adoptUrlState} />
      </React.Suspense>
      {children}
    </SearchStoreContext.Provider>
  );
}

/**
 * Reports the current query string to the store, on mount and on every change.
 */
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
