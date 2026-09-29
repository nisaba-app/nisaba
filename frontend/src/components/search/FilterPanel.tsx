import { FilterControls } from "./FilterControls";
import { ResultRenderer } from "@/lib/search/result-renderer";
import type { FilterState } from "@/lib/search/request-params";
import type {
  FilterHandlers,
  FilterPanelState,
  FilterResults,
} from "@/lib/search/filter-types";

export interface FilterPanelProps {
  filters: FilterState;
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
  const { results: items, currentArgs, onSelect } = results;
  return (
    <div>
      <FilterControls filters={filters} handlers={handlers} />
      <ResultRenderer
        status={{ loading, results: items, category }}
        selection={{ currentArgs, onSelect }}
      />
    </div>
  );
}
