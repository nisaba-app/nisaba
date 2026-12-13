import * as React from "react";
import { Filter, Search } from "lucide-react";
import { Toggle } from "@/components/ui/toggle";
import { Command as CommandPrimitive } from "cmdk";
import { cn } from "@/lib/utils";
import {
  AGGREGATE_CATEGORY,
  getCategoryLabel,
} from "@/lib/search/request-params";
import type { SearchCategory } from "@/lib/search/request-params";

export interface SearchInputFlatProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "onChange" | "onKeyDown"
> {
  query: string;
  onQueryChange: (q: string) => void;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  category?: SearchCategory;
  filterActive?: boolean;
  onFilterToggle?: (active: boolean) => void;
  hasActiveFilters?: boolean;
  resultsCount?: number;
  onSearch?: () => void;
  placeholder?: string;
  disabled?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  inputRef?: React.Ref<HTMLInputElement>;
  ref?: React.Ref<HTMLInputElement>;
}

export interface SearchInputLegacyProps {
  input: {
    query: string;
    onQueryChange: (q: string) => void;
    category?: SearchCategory;
    onFocus?: () => void;
    onBlur?: () => void;
  };
  actions: {
    filterActive: boolean;
    onFilterToggle: (v: boolean) => void;
    hasActiveFilters: boolean;
    resultsCount?: number;
    onSearch: () => void;
    onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  };
  className?: string;
  inputRef?: React.Ref<HTMLInputElement>;
  ref?: React.Ref<HTMLInputElement>;
}

export type SearchInputProps = SearchInputFlatProps | SearchInputLegacyProps;

// Helper to normalize flat vs nested props
function normalizeProps(props: SearchInputProps): SearchInputFlatProps {
  if ("input" in props && "actions" in props) {
    const { input, actions, className, inputRef, ref } = props;
    return {
      query: input.query,
      onQueryChange: input.onQueryChange,
      category: input.category,
      onFocus: input.onFocus,
      onBlur: input.onBlur,
      filterActive: actions.filterActive,
      onFilterToggle: actions.onFilterToggle,
      hasActiveFilters: actions.hasActiveFilters,
      resultsCount: actions.resultsCount,
      onSearch: actions.onSearch,
      onKeyDown: actions.onKeyDown,
      className,
      inputRef: inputRef ?? ref,
    };
  }
  return props;
}

export function SearchInput(rawProps: SearchInputProps) {
  const props = normalizeProps(rawProps);
  const {
    query,
    onQueryChange,
    category = AGGREGATE_CATEGORY,
    filterActive = false,
    onFilterToggle,
    hasActiveFilters = false,
    resultsCount,
    onSearch,
    placeholder,
    disabled = false,
    onFocus,
    onBlur,
    className,
    onKeyDown,
    inputRef,
    ref,
    ...rest
  } = props;

  const targetRef = inputRef ?? ref;
  const defaultPlaceholder = `Search ${getCategoryLabel(category).toLowerCase()}...`;

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-sm border bg-background p-1",
        "transition-shadow focus-within:border-ring focus-within:ring-1 focus-within:ring-ring",
        disabled && "opacity-50 pointer-events-none",
        className,
      )}
      {...rest}
    >
      {/* Filter Disclosure Toggle */}
      <Toggle
        pressed={filterActive}
        onPressedChange={onFilterToggle}
        aria-label={
          hasActiveFilters
            ? "Toggle filter panel (filters applied)"
            : "Toggle filter panel"
        }
        aria-expanded={filterActive}
        disabled={disabled}
        className={cn(
          "group size-9 shrink-0 p-0 aspect-square rounded-sm",
          "hover:bg-accent hover:text-accent-foreground",
          "aria-pressed:bg-filter-indicator aria-pressed:text-filter-indicator-on",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        )}
      >
        <div className="relative flex items-center justify-center">
          <Filter className="size-4 shrink-0" aria-hidden="true" />
          {hasActiveFilters && (
            <>
              {/* Semantic badge */}
              <span
                className={cn(
                  "absolute -top-1 -right-1 size-2 rounded-full",
                  "bg-filter-indicator group-aria-pressed:bg-filter-indicator-on",
                  "ring-1 ring-background",
                )}
                aria-hidden="true"
              />
              <span className="sr-only">(Active filters applied)</span>
            </>
          )}
        </div>
      </Toggle>

      {/* Command Primitive Input */}
      <CommandPrimitive.Input
        ref={targetRef}
        data-search-input=""
        value={query}
        onValueChange={onQueryChange}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        onBlur={onBlur}
        disabled={disabled}
        placeholder={placeholder ?? defaultPlaceholder}
        className={cn(
          "w-full bg-transparent text-sm placeholder:text-muted-foreground outline-none",
          "disabled:cursor-not-allowed disabled:opacity-50",
        )}
      />

      {/* Result Indicator & Submit Action */}
      <div className="flex items-center gap-2 pr-0.5">
        {resultsCount !== undefined && resultsCount > 0 && (
          <span
            className="text-xs font-medium text-muted-foreground tabular-nums select-none"
            aria-label={`${resultsCount} results found`}
          >
            {resultsCount}
          </span>
        )}

        <button
          type="button"
          onClick={onSearch}
          disabled={disabled}
          aria-label="Submit search"
          className={cn(
            "inline-flex size-9 shrink-0 items-center justify-center rounded-sm",
            "bg-primary-solid text-primary-solid-foreground hover:bg-primary-solid-hover",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
            "transition-colors active:scale-95 disabled:pointer-events-none disabled:opacity-50",
          )}
        >
          <Search className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
