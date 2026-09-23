import * as React from "react";
import { Filter } from "lucide-react";
import { Toggle } from "@/components/ui/toggle";
import { Command as CommandPrimitive } from "cmdk";

export interface SearchInputProps {
  input: {
    query: string;
    onQueryChange: (q: string) => void;
    category: string;
    onFocus: () => void;
    onBlur: () => void;
  };
  actions: {
    filterActive: boolean;
    onFilterToggle: (v: boolean) => void;
    hasActiveFilters: boolean;
    resultsCount: number;
    onSearch: () => void;
    onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  };
}

export function SearchInput({ input, actions }: SearchInputProps) {
  const { query, onQueryChange, category, onFocus, onBlur } = input;
  const { filterActive, onFilterToggle, hasActiveFilters, resultsCount, onSearch, onKeyDown } = actions;

  return (
    <div
      className="flex items-center gap-3 rounded-sm border bg-background p-1 *:data-[slot=input-group-addon]:pl-2!"
      onKeyDown={onKeyDown}
    >
      <Toggle
        pressed={filterActive}
        onPressedChange={onFilterToggle}
        aria-label="Toggle filter"
        className="w-8 h-8 p-0 shrink-0 aspect-square"
      >
        <div className="relative">
          <Filter className="size-4 shrink-0" />
          {hasActiveFilters && (
            <span className="bg-blue-500 size-2 rounded-full absolute -top-0.5 -right-0.5" />
          )}
        </div>
      </Toggle>
      <CommandPrimitive.Input
        placeholder={`Search ${category.toLowerCase()}...`}
        value={query}
        onValueChange={onQueryChange}
        onFocus={onFocus}
        onBlur={onBlur}
        className="w-full bg-transparent text-base outline-none"
      />
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">{resultsCount}</span>
        <button
          type="button"
          onClick={onSearch}
          className="inline-flex items-center gap-1 rounded-sm bg-primary px-2 py-1.5 h-8 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Search
        </button>
      </div>
    </div>
  );
}
