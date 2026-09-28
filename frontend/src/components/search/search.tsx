"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Command } from "@/components/ui/command";
import { SearchInput } from "./SearchInput";
import { FilterPanel } from "./FilterPanel";
import { ResultRenderer } from "@/lib/search/result-renderer";
import {
  isSearchableQuery,
  buildSearchArgs,
  normalizeQuery,
} from "@/lib/search/search-args";
import { useClickOutside } from "@/lib/search/use-click-outside";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { fetchBooks, fetchAgents, fetchUsers } from "@/lib/fetch";
import type { ApiBook, ApiAgent, ApiUser } from "@/lib/fetch";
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

export interface FilterState {
  category: string;
  domainValues: string[];
  genreValues: string[];
  topicValues: string[];
  order: string;
}

const SEARCH_DEBOUNCE_MS = 350;
const NOOP_SEARCH = (args: SearchArgs) => console.log(args);
const EMPTY_RESULTS: SearchResults = Object.freeze({
  books: [],
  agents: [],
  users: [],
});

function hasActiveFilters(args: SearchArgs): boolean {
  return (
    args.category !== "All" ||
    args.domainValues.length > 0 ||
    args.genreValues.length > 0 ||
    args.topicValues.length > 0 ||
    args.order !== "Relevance"
  );
}

/**
 * Unified data fetcher strategy isolating category-specific network logic.
 */
async function fetchCategorizedSearch(
  query: string,
  category: string,
  filters: {
    domainValues: string[];
    genreValues: string[];
    topicValues: string[];
    order: string;
  },
  signal: AbortSignal
): Promise<SearchResults> {
  const filterParams = new URLSearchParams();
  filters.domainValues.forEach((v) => filterParams.append("domains", v));
  filters.genreValues.forEach((v) => filterParams.append("genres", v));
  filters.topicValues.forEach((v) => filterParams.append("topics", v));
  if (filters.order && filters.order !== "Relevance") {
    filterParams.set("order", filters.order);
  }

  const buildParams = (key: string) => {
    const p = new URLSearchParams(filterParams);
    p.set(key, query);
    return p;
  };

  if (category === "Books") {
    const res = await fetchBooks(buildParams("title"), { signal });
    return {
      books: res.success ? (res.data as ApiBook[]) : [],
      agents: [],
      users: [],
    };
  }

  if (category === "Authors") {
    const res = await fetchAgents(buildParams("name"), { signal });
    return {
      books: [],
      agents: res.success ? (res.data as ApiAgent[]) : [],
      users: [],
    };
  }

  if (category === "Users") {
    const res = await fetchUsers(buildParams("fullName"), { signal });
    return {
      books: [],
      agents: [],
      users: res.success ? (res.data as ApiUser[]) : [],
    };
  }

  // Default: "All"
  const [booksRes, agentsRes, usersRes] = await Promise.all([
    fetchBooks(buildParams("title"), { signal }),
    fetchAgents(buildParams("name"), { signal }),
    fetchUsers(buildParams("fullName"), { signal }),
  ]);

  return {
    books: booksRes.success ? (booksRes.data as ApiBook[]) : [],
    agents: agentsRes.success ? (agentsRes.data as ApiAgent[]) : [],
    users: usersRes.success ? (usersRes.data as ApiUser[]) : [],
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
    category: pathname === "/books" ? "Books" : "All",
    domainValues: [],
    genreValues: [],
    topicValues: [],
    order: "Relevance",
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
  const showList = isSearchableQuery(trimmedQuery);
  const dropdownOpen = !manualClose && (filterActive || showList);

  // `results` and `loading` are derived from whether the last settled response
  // still matches the request in flight, so the fetch effect never has to set
  // state synchronously (which would cascade a render per keystroke).
  const filterKey = `${filters.domainValues.join(",")}|${filters.genreValues.join(",")}|${filters.topicValues.join(",")}|${filters.order}`;
  const requestKey = `${debouncedQuery}|${filters.category}|${filterKey}`;
  const settledIsCurrent = settled !== null && settled.key === requestKey;
  const loading = isSearchableQuery(debouncedQuery) && !settledIsCurrent;
  const results = settledIsCurrent ? settled.data : EMPTY_RESULTS;

  const currentArgs = React.useMemo(
    () =>
      buildSearchArgs({
        query: trimmedQuery,
        ...filters,
      }),
    [trimmedQuery, filters]
  );

  const activeFilters = React.useMemo(
    () => hasActiveFilters(currentArgs),
    [currentArgs]
  );

  const totalResults =
    results.books.length + results.agents.length + results.users.length;

  // --- Handlers ---

  const updateFilter = React.useCallback(
    <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleQueryChange = React.useCallback((q: string) => {
    setManualClose(false);
    setQuery(q);
  }, []);

  const handleCategoryChange = React.useCallback(
    (nextCategory: string) => {
      updateFilter("category", nextCategory);
    },
    [updateFilter]
  );

  const handleSubmit = React.useCallback(() => {
    if (!isSearchableQuery(trimmedQuery)) return;
    onSearch(currentArgs);
  }, [trimmedQuery, currentArgs, onSearch]);

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  // --- Data Fetching (Debounced, Abortable, Race-Condition Safe) ---
  // Only triggers when the debounced value settles; no setTimeout here.

  React.useEffect(() => {
    if (!isSearchableQuery(debouncedQuery)) return;

    const controller = new AbortController();
    const currentRequestId = ++requestIdRef.current;

    fetchCategorizedSearch(
      debouncedQuery,
      filters.category,
      {
        domainValues: filters.domainValues,
        genreValues: filters.genreValues,
        topicValues: filters.topicValues,
        order: filters.order,
      },
      controller.signal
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
  }, [
    debouncedQuery,
    filters.category,
    requestKey,
    filters.domainValues,
    filters.genreValues,
    filters.topicValues,
    filters.order,
  ]);

  // --- Outside Interaction ---

  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const clickOutsideRefs = React.useMemo(
    () =>
      [searchRef, dropdownRef, toggleButtonRef] as React.RefObject<HTMLElement | null>[],
    [toggleButtonRef]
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
          fullWidth ? "relative" : "flex items-center justify-center"
        )}
      >
        <Command
          className={cn(
            "relative p-0 w-full h-fit gap-1 overflow-visible rounded-sm",
            !fullWidth && "max-w-[800px]"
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
