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
import { fetchBooks, fetchAgents, fetchUsers } from "@/lib/fetch";
import type { ApiBook, ApiAgent, ApiUser } from "@/lib/fetch";
import type { SearchResults } from "@/lib/search/filter-types";
import type { SearchArgs } from "@/lib/search/search-args";
import { cn } from "@/lib/utils";

export interface BookSearchProps {
  onSearch?: (args: SearchArgs) => void;
  className?: string;
}

function hasActiveFilters(args: SearchArgs): boolean {
  return (
    args.category !== "All" ||
    args.domainValues.length > 0 ||
    args.genreValues.length > 0 ||
    args.topicValues.length > 0 ||
    args.order !== "Relevance"
  );
}

export function BookSearch({
  onSearch = (args) => console.log(args),
  className,
}: BookSearchProps) {
  const pathname = usePathname();
  const initialCategory = pathname === "/books" ? "Books" : "All";

  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<SearchResults>({
    books: [],
    agents: [],
    users: [],
  });
  const [loading, setLoading] = React.useState(false);
  const [filterActive, setFilterActive] = React.useState(false);
  const [manualClose, setManualClose] = React.useState(false);
  const [category, setCategory] = React.useState(initialCategory);
  const [domainValues, setDomainValues] = React.useState<string[]>([]);
  const [genreValues, setGenreValues] = React.useState<string[]>([]);
  const [topicValues, setTopicValues] = React.useState<string[]>([]);
  const [order, setOrder] = React.useState("Relevance");

  const trimmedQuery = React.useMemo(() => normalizeQuery(query), [query]);

  const showList = isSearchableQuery(trimmedQuery);
  const dropdownOpen = !manualClose && (filterActive || showList);

  const currentArgs = buildSearchArgs({
    query: trimmedQuery,
    category,
    domainValues,
    genreValues,
    topicValues,
    order,
  });

  const activeFilters = hasActiveFilters(currentArgs);

  const handleQueryChange = React.useCallback((q: string) => {
    setManualClose(false);
    setQuery(q);
    if (!isSearchableQuery(normalizeQuery(q))) {
      setResults({ books: [], agents: [], users: [] });
      setLoading(false);
    }
  }, []);

  const handleCategoryChange = React.useCallback(
    (c: string) => {
      setCategory(c);
      if (!isSearchableQuery(trimmedQuery)) {
        setResults({ books: [], agents: [], users: [] });
        setLoading(false);
      }
    },
    [trimmedQuery],
  );

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (!isSearchableQuery(trimmedQuery)) return;
        onSearch?.(currentArgs);
      }
    },
    [trimmedQuery, currentArgs, onSearch],
  );

  const handleSubmit = React.useCallback(() => {
    if (!isSearchableQuery(trimmedQuery)) return;
    onSearch?.(currentArgs);
  }, [trimmedQuery, currentArgs, onSearch]);

  const searchRef = React.useRef<HTMLDivElement>(null);
  const requestIdRef = React.useRef(0);

  React.useEffect(() => {
    if (!isSearchableQuery(trimmedQuery)) return;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      const requestId = ++requestIdRef.current;
      setLoading(true);

      if (category === "All") {
        Promise.all([
          fetchBooks(new URLSearchParams({ title: trimmedQuery }), {
            signal: controller.signal,
          }),
          fetchAgents(new URLSearchParams({ name: trimmedQuery }), {
            signal: controller.signal,
          }),
          fetchUsers(new URLSearchParams({ fullName: trimmedQuery }), {
            signal: controller.signal,
          }),
        ])
          .then(([booksRes, agentsRes, usersRes]) => {
            if (requestId !== requestIdRef.current || controller.signal.aborted)
              return;
            setResults({
              books: booksRes.success ? (booksRes.data as ApiBook[]) : [],
              agents: agentsRes.success ? (agentsRes.data as ApiAgent[]) : [],
              users: usersRes.success ? (usersRes.data as ApiUser[]) : [],
            });
            setLoading(false);
          })
          .catch((error: unknown) => {
            if (requestId !== requestIdRef.current || controller.signal.aborted)
              return;
            if (
              typeof error === "object" &&
              error !== null &&
              "name" in error &&
              (error as { name: unknown }).name === "AbortError"
            ) {
              setLoading(false);
              return;
            }
            setResults({ books: [], agents: [], users: [] });
            setLoading(false);
          });
      } else if (category === "Books") {
        fetchBooks(new URLSearchParams({ title: trimmedQuery }), {
          signal: controller.signal,
        })
          .then((response) => {
            if (requestId !== requestIdRef.current || controller.signal.aborted)
              return;
            setResults({
              books: response.success ? (response.data as ApiBook[]) : [],
              agents: [],
              users: [],
            });
            setLoading(false);
          })
          .catch((error: unknown) => {
            if (requestId !== requestIdRef.current || controller.signal.aborted)
              return;
            if (
              typeof error === "object" &&
              error !== null &&
              "name" in error &&
              (error as { name: unknown }).name === "AbortError"
            ) {
              setLoading(false);
              return;
            }
            setResults({ books: [], agents: [], users: [] });
            setLoading(false);
          });
      } else if (category === "Authors") {
        fetchAgents(new URLSearchParams({ name: trimmedQuery }), {
          signal: controller.signal,
        })
          .then((response) => {
            if (requestId !== requestIdRef.current || controller.signal.aborted)
              return;
            setResults({
              books: [],
              agents: response.success ? (response.data as ApiAgent[]) : [],
              users: [],
            });
            setLoading(false);
          })
          .catch((error: unknown) => {
            if (requestId !== requestIdRef.current || controller.signal.aborted)
              return;
            if (
              typeof error === "object" &&
              error !== null &&
              "name" in error &&
              (error as { name: unknown }).name === "AbortError"
            ) {
              setLoading(false);
              return;
            }
            setResults({ books: [], agents: [], users: [] });
            setLoading(false);
          });
      } else if (category === "Users") {
        fetchUsers(new URLSearchParams({ fullName: trimmedQuery }), {
          signal: controller.signal,
        })
          .then((response) => {
            if (requestId !== requestIdRef.current || controller.signal.aborted)
              return;
            setResults({
              books: [],
              agents: [],
              users: response.success ? (response.data as ApiUser[]) : [],
            });
            setLoading(false);
          })
          .catch((error: unknown) => {
            if (requestId !== requestIdRef.current || controller.signal.aborted)
              return;
            if (
              typeof error === "object" &&
              error !== null &&
              "name" in error &&
              (error as { name: unknown }).name === "AbortError"
            ) {
              setLoading(false);
              return;
            }
            setResults({ books: [], agents: [], users: [] });
            setLoading(false);
          });
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmedQuery, category, domainValues, genreValues, topicValues, order]);

  useClickOutside(searchRef, () => {
    if (dropdownOpen) {
      setFilterActive(false);
      setManualClose(true);
    }
  });

  const totalResults =
    results.books.length + results.agents.length + results.users.length;

  return (
    <div className={cn(className)} ref={searchRef}>
      <Command
        className="relative p-0 w-full max-w-200 h-fit gap-1 overflow-visible rounded-sm"
        onKeyDown={handleKeyDown}
      >
        <SearchInput
          input={{
            query,
            onQueryChange: handleQueryChange,
            category,
            onFocus: () => undefined,
            onBlur: () => undefined,
          }}
          actions={{
            filterActive,
            onFilterToggle: (v: boolean) => {
              setManualClose(false);
              setFilterActive(v);
            },
            hasActiveFilters: activeFilters,
            resultsCount: totalResults,
            onSearch: handleSubmit,
            onKeyDown: handleKeyDown,
          }}
        />
        {dropdownOpen && (
          <div
            data-testid="search-dropdown"
            className="absolute left-0 right-0 top-full z-50 mt-1 rounded-sm border bg-popover shadow-md overflow-visible"
            style={{ position: "absolute" }}
          >
            {filterActive && (
              <FilterPanel
                filters={{
                  category,
                  domainValues,
                  genreValues,
                  topicValues,
                  order,
                }}
                handlers={{
                  onCategoryChange: handleCategoryChange,
                  onDomainChange: setDomainValues,
                  onGenreChange: setGenreValues,
                  onTopicChange: setTopicValues,
                  onOrderChange: setOrder,
                }}
                state={{ showList, loading }}
                results={{
                  results,
                  currentArgs,
                  onSelect: onSearch,
                }}
              />
            )}
            {!filterActive && showList && (
              <ResultRenderer
                status={{ loading, results, category }}
                selection={{ currentArgs, onSelect: onSearch }}
              />
            )}
          </div>
        )}
      </Command>
    </div>
  );
}
