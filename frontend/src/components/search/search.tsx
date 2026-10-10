"use client";

import * as React from "react";
import { Command } from "@/components/ui/command";
import { SearchInput } from "./SearchInput";
import { FilterPanel } from "./FilterPanel";
import { ResultRenderer } from "@/lib/search/result-renderer";
import { isSearchableQuery } from "@/lib/search/search-args";
import { useSearchStore } from "./search-store";
import type { SearchArgs } from "@/lib/search/search-args";
import type { SearchCategory } from "@/lib/search/request-params";
import { cn } from "@/lib/utils";

export interface BookSearchProps {
  onSearch?: (args: SearchArgs) => void;
  className?: string;
  fullWidth?: boolean;
}

const NOOP_SEARCH = (args: SearchArgs) => console.log(args);

// --- Component ---

/**
 * Presentation only. Query, filters, results, the request itself and the
 * outside-click dismissal all live in `SearchProvider`.
 */
export function BookSearch({
  onSearch = NOOP_SEARCH,
  className,
  fullWidth = false,
}: BookSearchProps) {
  const {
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
  } = useSearchStore();

  // --- Handlers ---

  const handleCategoryChange = React.useCallback(
    (nextCategory: SearchCategory) => {
      updateFilter("category", nextCategory);
    },
    [updateFilter],
  );

  const handleSubmit = React.useCallback(() => {
    if (!isSearchableQuery(currentArgs.query) && !activeFilters) return;
    onSearch(currentArgs);
  }, [currentArgs, onSearch, activeFilters]);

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

  return (
    <div
      data-search-root=""
      className={cn("min-w-0 w-full", fullWidth && "relative", className)}
    >
      <div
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
              onQueryChange: setQuery,
              category: filters.category,
              onFocus: () => undefined,
              onBlur: () => undefined,
            }}
            actions={{
              filterActive,
              onFilterToggle: openFilterPanel,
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
