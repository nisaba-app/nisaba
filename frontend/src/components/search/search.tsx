"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Command } from "@/components/ui/command";
import { SearchInput } from "./SearchInput";
import { FilterPanel } from "./FilterPanel";
import { ResultRenderer } from "@/lib/search/result-renderer";
import {
  isSearchableQuery,
  hasActiveFilters,
  normalizeQuery,
} from "@/lib/search/search-args";
import {
  AGGREGATE_CATEGORY,
  ORDER_RELEVANCE,
  buildRequestParams,
  type FilterState,
} from "@/lib/search/request-params";
import { useClickOutside } from "@/lib/search/use-click-outside";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { fetchBooks, fetchAgents, fetchUsers } from "@/lib/fetch";
import type { Book, Agent, User } from "@/types";
import type { SearchResults } from "@/lib/search/filter-types";
import type { SearchArgs } from "@/lib/search/search-args";
import { cn } from "@/lib/utils";

// --- Types & Constants ---

export interface BookSearchProps {
  onSearch?: (args: SearchArgs) => void;
  className?: string;
  fullWidth?: boolean;
  onClose?: () => void;
  toggleButtonRef?: React.RefObject<HTMLButtonElement | null>;
}

const SEARCH_DEBOUNCE_MS = 350;
const NOOP_SEARCH = (args: SearchArgs) => console.log(args);
const EMPTY_RESULTS: SearchResults = Object.freeze({
  books: [],
  agents: [],
  users: [],
});

/**
 * Unified data fetcher strategy isolating category-specific network logic.
 */
async function fetchCategorizedSearch(
  query: string,
  category: string,
  filters: FilterState,
  signal: AbortSignal,
): Promise<SearchResults> {
  const buildParams = (entityCategory: string) =>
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

// --- Component ---

export function BookSearch({
  onSearch = NOOP_SEARCH,
  className,
  fullWidth = false,
  onClose,
  toggleButtonRef,
}: BookSearchProps) {
  const pathname = usePathname();
  const searchRef = React.useRef<HTMLDivElement>(null);
  const requestIdRef = React.useRef(0);

  // Consolidated Filter State
  const [filters, setFilters] = React.useState<FilterState>(() => ({
    category: pathname === "/books" ? "Books" : AGGREGATE_CATEGORY,
    domainValues: [],
    genreValues: [],
    topicValues: [],
    order: ORDER_RELEVANCE,
  }));

  // UI & Query State
  const [query, setQuery] = React.useState("");
  const [settled, setSettled] = React.useState<{
    key: string;
    data: SearchResults;
  } | null>(null);
  const [filterActive, setFilterActive] = React.useState(false);
  const [manualClose, setManualClose] = React.useState(false);

  // Derived Search Values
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

  // --- Handlers ---

  const updateFilter = React.useCallback(
    <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const handleQueryChange = React.useCallback((q: string) => {
    setManualClose(false);
    setQuery(q);
  }, []);

  const handleCategoryChange = React.useCallback(
    (nextCategory: string) => {
      updateFilter("category", nextCategory);
    },
    [updateFilter],
  );

  const handleSubmit = React.useCallback(() => {
    if (!isSearchableQuery(trimmedQuery) && !activeFilters) return;
    onSearch(currentArgs);
  }, [trimmedQuery, currentArgs, onSearch, activeFilters]);

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key !== "Enter") return;
      // With results rendered, Enter must open the highlighted item (cmdk's
      // select). Only fall back to submitting when there is nothing to open.
      if (dropdownOpen && totalResults > 0) return;
      e.preventDefault();
      handleSubmit();
    },
    [dropdownOpen, totalResults, handleSubmit],
  );

  // Clicking a result navigates without unmounting this component, and that
  // click lands inside the dropdown, so useClickOutside treats it as inside.
  // Dismiss on route change instead; adjusting state during render also covers
  // back/forward, where the pathname returns to a previously seen value.
  const [routePath, setRoutePath] = React.useState(pathname);
  if (routePath !== pathname) {
    setRoutePath(pathname);
    setManualClose(true);
    setFilterActive(false);
  }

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

        // An abort means a newer request owns the screen, so leave `settled`
        // stale on purpose. A real failure settles empty so loading can end.
        if (!isAbort) {
          setSettled({ key: requestKey, data: EMPTY_RESULTS });
        }
      });

    return () => {
      controller.abort();
    };
  }, [debouncedQuery, filters, requestKey, activeFilters]);

  // --- Outside Interaction ---

  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const clickOutsideRefs = React.useMemo(
    () =>
      [
        searchRef,
        dropdownRef,
        toggleButtonRef,
      ] as React.RefObject<HTMLElement | null>[],
    [toggleButtonRef],
  );

  useClickOutside(clickOutsideRefs, () => {
    if (dropdownOpen) {
      setFilterActive(false);
      setManualClose(true);
    }
    if (fullWidth && onClose) {
      onClose();
    }
  });

  return (
    <div className={cn("min-w-0 w-full", fullWidth && "relative", className)}>
      <div
        ref={searchRef}
        className={cn(
          "w-full",
          fullWidth ? "relative" : "flex items-center justify-center",
        )}
      >
        <Command
          className={cn(
            "relative p-0 w-full h-fit gap-1 overflow-visible rounded-sm",
            !fullWidth && "max-w-[800px]",
          )}
          // The API is the single source of truth for matching; cmdk's
          // client-side filter would re-score and hide server results.
          shouldFilter={false}
          onKeyDown={handleKeyDown}
        >
          <SearchInput
            input={{
              query,
              onQueryChange: handleQueryChange,
              category: filters.category,
              onFocus: () => undefined,
              onBlur: () => undefined,
            }}
            actions={{
              filterActive,
              onFilterToggle: (active: boolean) => {
                setManualClose(false);
                setFilterActive(active);
              },
              hasActiveFilters: activeFilters,
              resultsCount: totalResults,
              onSearch: handleSubmit,
              onKeyDown: handleKeyDown,
            }}
          />

          {dropdownOpen && (
            <div
              ref={dropdownRef}
              data-testid="search-dropdown"
              className="absolute left-0 right-0 top-full z-50 mt-1 rounded-sm border bg-popover shadow-md overflow-visible"
            >
              {filterActive ? (
                <FilterPanel
                  filters={filters}
                  handlers={{
                    onCategoryChange: handleCategoryChange,
                    onDomainChange: (v) => updateFilter("domainValues", v),
                    onGenreChange: (v) => updateFilter("genreValues", v),
                    onTopicChange: (v) => updateFilter("topicValues", v),
                    onOrderChange: (o) => updateFilter("order", o),
                  }}
                  state={{ showList, loading }}
                  results={{
                    results,
                    currentArgs,
                    onSelect: onSearch,
                  }}
                />
              ) : (
                showList && (
                  <ResultRenderer
                    status={{ loading, results, category: filters.category }}
                    selection={{ currentArgs, onSelect: onSearch }}
                  />
                )
              )}
            </div>
          )}
        </Command>
      </div>
    </div>
  );
}
