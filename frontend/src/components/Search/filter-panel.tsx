import { FilterControls } from "./filter-controls";
import { ResultRenderer } from "@/lib/search/result-renderer";
import type { SearchFilters } from "@/lib/search/search-args";
import type {
  FilterHandlers,
  FilterPanelState,
  FilterResults,
} from "@/lib/search/filter-types";

export interface FilterPanelProps {
  filters: SearchFilters;
  handlers: FilterHandlers;
  results: FilterResults;
  state: FilterPanelState;
}

export function FilterPanel({
  filters,
  handlers,
  state,
  results,
}: FilterPanelProps) {
  const { category } = filters;
  const { loading } = state;
  const { results: items, currentArgs, onSelect, onDismiss } = results;
  return (
    <div>
      <FilterControls filters={filters} handlers={handlers} />
      <ResultRenderer
        status={{ loading, results: items, category }}
        selection={{ currentArgs, onSelect, onDismiss }}
      />
    </div>
  );
}
