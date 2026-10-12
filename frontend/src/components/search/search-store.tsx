"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import {
  isSearchableQuery,
  hasActiveFilters,
  normalizeQuery,
} from "@/lib/search/search-args";
import {
  AGGREGATE_CATEGORY,
  ORDER_RELEVANCE,
  buildRequestParams,
  type EntityCategory,
  type SearchCategory,
  type FilterState,
} from "@/lib/search/request-params";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { fetchBooks, fetchAgents, fetchUsers } from "@/lib/fetch";
import type { Book, Agent, User } from "@/types";
import type { SearchResults } from "@/lib/search/filter-types";
import type { SearchArgs } from "@/lib/search/search-args";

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

const EMPTY_RESULTS: SearchResults = Object.freeze({
  books: [],
  agents: [],
  users: [],
});

/**
 * Unified data fetcher strategy isolating category-specific logic.
 */
async function fetchCategorizedSearch(
  query: string,
  category: SearchCategory,
  filters: FilterState,
  signal: AbortSignal,
): Promise<SearchResults> {
  const buildParams = (entityCategory: EntityCategory) =>
    buildRequestParams(category, entityCategory, query, filters);

  if (category === "Books") {
    const res = await fetchBooks(buildParams("Books"), { signal });
    return {
      books: res.success ? (res.data as Book[]) : [],
      agents: [],
      users: [],
    };
  }

  if (category === "Authors") {
    const res = await fetchAgents(buildParams("Authors"), { signal });
    return {
      books: [],
      agents: res.success ? (res.data as Agent[]) : [],
      users: [],
    };
  }

  if (category === "Users") {
    const res = await fetchUsers(buildParams("Users"), { signal });
    return {
      books: [],
      agents: [],
      users: res.success ? (res.data as User[]) : [],
    };
  }

  // Default: the aggregate category
  const [booksRes, agentsRes, usersRes] = await Promise.all([
    fetchBooks(buildParams("Books"), { signal }),
    fetchAgents(buildParams("Authors"), { signal }),
    fetchUsers(buildParams("Users"), { signal }),
  ]);

  return {
    books: booksRes.success ? (booksRes.data as Book[]) : [],
    agents: agentsRes.success ? (agentsRes.data as Agent[]) : [],
    users: usersRes.success ? (usersRes.data as User[]) : [],
  };
}

export interface SearchStore {
  query: string;
  setQuery: (query: string) => void;
  filters: FilterState;
  updateFilter: <K extends keyof FilterState>(
    key: K,
    value: FilterState[K],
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
 *
 * The phone, tablet and desktop navbars all stay mounted at once and only
 * toggle `display`, so each `BookSearch` used to be an independent instance
 * with its own query, filters and results.
 *
 * This provider centralizes the state so a resize does not reset the search.
 */
export function SearchProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const requestIdRef = React.useRef(0);
  const [focusRequest, setFocusRequest] = React.useState(0);
  const focusPendingRef = React.useRef(false);

  const [filters, setFilters] = React.useState<FilterState>(() => ({
    category: pathname === "/books" ? "Books" : AGGREGATE_CATEGORY,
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
    results.books.length + results.agents.length + results.users.length;

  const updateFilter = React.useCallback(
    <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
      setManualClose(false);
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const setQuery = React.useCallback((q: string) => {
    setManualClose(false);
    setQueryState(q);
  }, []);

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

  // A session can become active without the user touching this navbar — the
  // query was typed on desktop and the window resized to phone. Reveal the
  // panel so that query stays visible. Reset on session end so the next one
  // can auto-expand too.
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
    if (!isSearchableQuery(debouncedQuery) && !activeFilters) return;

    const controller = new AbortController();
    const currentRequestId = ++requestIdRef.current;

    fetchCategorizedSearch(
      debouncedQuery,
      filters.category,
      filters,
      controller.signal,
    )
      .then((data) => {
        if (
          currentRequestId === requestIdRef.current &&
          !controller.signal.aborted
        ) {
          setSettled({ key: requestKey, data });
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
  }, [debouncedQuery, filters, requestKey, activeFilters]);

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
      {children}
    </SearchStoreContext.Provider>
  );
}

export function useSearchStore(): SearchStore {
  const store = React.useContext(SearchStoreContext);
  if (!store) {
    throw new Error("useSearchStore must be used within a SearchProvider");
  }
  return store;
}
