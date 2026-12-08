"use client";

import { useDebounce } from "@/lib/hooks/use-debounce";
import {
  useFilterOptionLabels,
  useFilterOptions,
} from "@/lib/search/filter-options";
import { topicIdValues } from "@/lib/search/url-params";
import { XIcon } from "lucide-react";
import React from "react";
import { Combobox } from "../ui/combobox";

export type FacetName = "domains" | "genres" | "topics";

interface FacetFieldProps {
  id: string;
  facet: FacetName;
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  onRemoveField: () => void;
  searchable: boolean;
}

export function FacetField({
  id,
  facet,
  label,
  values,
  onChange,
  onRemoveField,
  searchable,
}: FacetFieldProps) {
  const uid = React.useId();
  const inputId = `${id}-${uid}`;

  const [query, setQuery] = React.useState("");
  const debouncedQuery = useDebounce(query, 300);
  const { options: loaded } = useFilterOptions(
    facet,
    searchable ? debouncedQuery : undefined,
  );

  // Topic chips hold IDs, so their labels are looked up separately; for other
  // facets there are no IDs and the hook no-ops.
  const topicIds = facet === "topics" ? topicIdValues(values) : [];
  const { labels: topicLabels } = useFilterOptionLabels("topics", topicIds);

  // No se ofrece lo que ya está seleccionado.
  const options = React.useMemo(
    () => loaded.filter((option) => !values.includes(option.value)),
    [loaded, values],
  );

  const handleChange = (next: string[]) => {
    setQuery("");
    onChange(next);
  };

  return (
    <div className="min-w-0 flex-1 desktop:min-w-48">
      <label htmlFor={inputId} className="mb-1 block text-sm font-medium">
        {label}
      </label>

      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <Combobox
            id={inputId}
            options={options}
            value={values}
            selectedLabels={topicLabels}
            onValueChange={handleChange}
            placeholder={
              values.length > 0 ? "" : `Search ${label.toLowerCase()}...`
            }
            onInputChange={searchable ? setQuery : undefined}
            showRemove
          />
        </div>
        <button
          type="button"
          aria-label={`Remove ${label} filter`}
          onClick={onRemoveField}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-input bg-background text-muted-foreground shadow-xs transition-colors hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
        >
          <XIcon className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
