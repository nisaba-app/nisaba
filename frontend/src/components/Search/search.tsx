"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command, CommandList } from "@/components/ui/command";
import { SearchInput } from "./search-input";
import { FilterPanel } from "./filter-panel";
import { ResultRenderer } from "@/lib/search/result-renderer";
import { isSearchableQuery } from "@/lib/search/search-args";
import { useSearchStore } from "./search-store";
import { buildSearchHref } from "@/lib/search/url-params";
import type { SearchArgs, SearchFilters } from "@/lib/search/search-args";
import { cn } from "@/lib/utils";

export interface BookSearchProps {
  onSearch?: (args: SearchArgs) => void;
  className?: string;
  fullWidth?: boolean;
}

// Elements whose own Enter means something.
const ENTER_OWNS_TARGET =
  'button, a[href], [role="button"], [role="combobox"], input:not([cmdk-input])';

// Whether Enter should run the search, or be left to whatever it was pressed on.
function enterRunsSearch(target: EventTarget | null): boolean {
  const element = target as Element | null;
  if (element?.closest?.("[cmdk-input]")) return true;
  return !element?.closest?.(ENTER_OWNS_TARGET);
}

// --- Component ---

/**
 * Presentation only. Query, filters, results, the request itself and the
 * outside-click dismissal all live in `SearchProvider`.
 */
export function BookSearch({
  onSearch,
  className,
  fullWidth = false,
}: BookSearchProps) {
  const router = useRouter();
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
    closeSearch,
  } = useSearchStore();

  const [browsing, setBrowsing] = React.useState(false);

  /** Guards the synthetic Home below from re-entering this handler. */
  const resettingRef = React.useRef(false);

  const resetSelection = React.useCallback(() => {
    setBrowsing(false);
  }, []);

  // --- Handlers ---

  // Filter changes replace the rows, so whatever was chosen among them is no
  // longer a choice the user made.
  const handleFilterChange = React.useCallback(
    <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => {
      resetSelection();
      updateFilter(key, value);
    },
    [resetSelection, updateFilter],
  );

  const submitToSearchPage = React.useCallback(
    (args: SearchArgs) => {
      closeSearch();
      router.push(buildSearchHref({ ...args, langCodeValues: [] }));
    },
    [closeSearch, router],
  );

  const submitSearch = onSearch ?? submitToSearchPage;

  const handleSubmit = React.useCallback(() => {
    if (!isSearchableQuery(currentArgs.query) && !activeFilters) return;
    submitSearch(currentArgs);
  }, [currentArgs, submitSearch, activeFilters]);

  // A new query replaces the rows, so whatever was chosen among them is no
  // longer a choice the user made.
  const handleQueryChange = React.useCallback(
    (next: string) => {
      resetSelection();
      setQuery(next);
    },
    [resetSelection, setQuery],
  );

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      // The synthetic Home below comes back through here.
      if (resettingRef.current) return;
      // Closes the overlay, like a dialog.
      if (e.key === "Escape") {
        closeSearch();
        return;
      }
      if (e.key === "Home" || e.key === "End") {
        setBrowsing(true);
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        setBrowsing(true);
        if (browsing) return;
        e.preventDefault();
        resettingRef.current = true;
        e.currentTarget.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Home", bubbles: true }),
        );
        resettingRef.current = false;
        return;
      }
      if (e.key !== "Enter") return;
      if (browsing) return;
      if (!enterRunsSearch(e.target)) return;
      e.preventDefault();
      handleSubmit();
    },
    [closeSearch, handleSubmit, browsing],
  );

  // Closing the overlay ends the browsing session; the next one opens with
  // nothing highlighted. Adjusted during render rather than in an effect — the
  // same pattern `SearchProvider` uses for its route-change reset.
  const [wasOpen, setWasOpen] = React.useState(dropdownOpen);
  if (wasOpen !== dropdownOpen) {
    setWasOpen(dropdownOpen);
    if (!dropdownOpen) setBrowsing(false);
  }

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
          label="Search books"
          data-selection-visible={browsing || undefined}
          className={cn(
            "relative p-0 w-full h-fit gap-1 overflow-visible rounded-sm",
            !fullWidth && "max-w-200",
          )}
          shouldFilter={false}
          disablePointerSelection
          loop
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
              onFilterToggle: openFilterPanel,
              hasActiveFilters: activeFilters,
              resultsCount: totalResults,
              onSearch: handleSubmit,
            }}
          />

          {/* `onSelect` is a dismissal, not a submit: a picked result already
              pushes its own entity route, so routing it through `onSearch`
              would fire a second, competing navigation. */}
          {dropdownOpen && (
            <div
              data-testid="search-dropdown"
              className="absolute left-0 right-0 top-full z-50 mt-1 rounded-sm border bg-popover shadow-md overflow-visible"
            >
              {filterActive ? (
                <FilterPanel
                  filters={filters}
                  handlers={{
                    onCategoryChange: (c) => handleFilterChange("category", c),
                    onDomainChange: (v) =>
                      handleFilterChange("domainValues", v),
                    onGenreChange: (v) => handleFilterChange("genreValues", v),
                    onTopicChange: (v) => handleFilterChange("topicValues", v),
                    onOrderChange: (o) => handleFilterChange("order", o),
                  }}
                  state={{ showList, loading }}
                  results={{
                    results,
                    currentArgs,
                    onSelect: closeSearch,
                    onDismiss: closeSearch,
                  }}
                />
              ) : (
                showList && (
                  <ResultRenderer
                    status={{ loading, results, category: filters.category }}
                    selection={{
                      currentArgs,
                      onSelect: closeSearch,
                      onDismiss: closeSearch,
                    }}
                  />
                )
              )}
            </div>
          )}
          {/* The list is always rendered, for aria things */}
          {!dropdownOpen && <CommandList hidden />}
        </Command>
      </div>
    </div>
  );
}
