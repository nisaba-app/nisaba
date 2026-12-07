"use client";

import { useDebounce } from "@/lib/hooks/use-debounce";
import { useFilterOptions } from "@/lib/search/filter-options";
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

  // No se ofrece lo que ya está seleccionado.
  const options = React.useMemo(
    () => loaded.filter((option) => !values.includes(option)),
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
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          ×
        </button>
      </div>
    </div>
  );
}
