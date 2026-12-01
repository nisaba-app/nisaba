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
    () => loaded.filter((o) => !values.includes(o)),
    [loaded, values],
  );

  const handleSelect = (picked: string[]) => {
    setQuery("");
    if (picked.length === 0) return;
    onChange(Array.from(new Set([...values, ...picked])));
  };

  const removeValue = (value: string) =>
    onChange(values.filter((v) => v !== value));

  return (
    <div className="min-w-48 flex-1">
      <label htmlFor={inputId} className="mb-1 block text-sm font-medium">
        {label}
      </label>

      {/* Caja de búsqueda con el botón de cerrar fuera de ella */}
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <Combobox
            id={inputId}
            options={options}
            value={[]}
            onValueChange={handleSelect}
            placeholder={`Search ${label.toLowerCase()}...`}
            onInputChange={searchable ? setQuery : undefined}
          />
        </div>
        <button
          type="button"
          aria-label={`Remove ${label} filter`}
          onClick={onRemoveField}
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          ×
        </button>
      </div>

      {/* Chips colocados fuera de la caja */}
      {values.length > 0 && (
        <ul
          className="mt-2 flex flex-wrap gap-1.5"
          aria-label={`Selected ${label}`}
        >
          {values.map((value) => (
            <li key={value}>
              <button
                type="button"
                aria-label={`Remove ${value}`}
                title="Click to remove"
                onClick={() => removeValue(value)}
                className="rounded-full border bg-muted px-2.5 py-0.5 text-sm transition-colors hover:bg-muted/70"
              >
                {value}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
