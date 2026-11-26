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
  /** Los dominios se cargan todos mientras que los géneros y temáticas se buscan al escribir. */
  searchable: boolean;
}

export function FacetField({
  id,
  facet,
  label,
  values,
  onChange,
  searchable,
}: FacetFieldProps) {
  const [query, setQuery] = React.useState("");
  const debouncedQuery = useDebounce(query, 300);
  const { options } = useFilterOptions(
    facet,
    searchable ? debouncedQuery : undefined,
  );
  const handleChange = (next: string[]) => {
    setQuery("");
    onChange(next);
  };

  return (
    <div className="min-w-48 flex-1">
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <Combobox
        id={id}
        options={options}
        value={values}
        onValueChange={handleChange}
        placeholder={`Select ${label.toLowerCase()}...`}
        onInputChange={searchable ? setQuery : undefined}
      ></Combobox>
    </div>
  );
}
