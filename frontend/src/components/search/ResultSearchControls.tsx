"use client";

import { useDebounce } from "@/lib/hooks/use-debounce";
import {
  buildSearchHref,
  parseSearchParams,
  SearchUrlState,
} from "@/lib/search/url-params";
import { useRouter, useSearchParams } from "next/navigation";
import React, { use } from "react";
import { SEARCH_DEBOUNCE_MS } from "./search-store";
import { FacetField, FacetName } from "./FacetField";

type FacetKey = "domainValues" | "genreValues" | "topicValues";

const FIELDS: ReadonlyArray<{
  key: FacetKey;
  facet: FacetName;
  label: string;
  searchable: boolean;
}> = [
  {
    key: "domainValues",
    facet: "domains",
    label: "Domains",
    searchable: false,
  },
  { key: "genreValues", facet: "genres", label: "Genres", searchable: true },
  { key: "topicValues", facet: "topics", label: "Topics", searchable: true },
];

export function ResultSearchControls() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlKey = searchParams.toString();

  const state = React.useMemo(
    () => parseSearchParams(new URLSearchParams(urlKey)),
    [urlKey],
  );

  // Leemos el estado más reciente pero sin pushear con cada cambio.
  const stateRef = React.useRef(state);
  stateRef.current = state;

  const push = React.useCallback(
    (patch: Partial<SearchUrlState>) => {
      // Si cambia el criterio se invalida la paginación
      const next: SearchUrlState = {
        ...stateRef.current,
        ...patch,
        page: undefined,
      };
      router.replace(buildSearchHref(next), { scroll: false });
    },
    [router],
  );

  // ---- Campos visibles ----
  const [added, setAdded] = React.useState<FacetKey[]>([]);
  const visible = FIELDS.filter(
    (f) => state[f.key].length > 0 || added.includes(f.key),
  );
  const available = FIELDS.filter((f) => !visible.some((v) => v.key === f.key));

  const addField = (key: FacetKey) =>
    setAdded((prev) => (prev.includes(key) ? prev : [...prev, key]));

  const removeField = (key: FacetKey) => {
    setAdded((prev) => prev.filter((k) => k !== key));
    if (state[key].length > 0) push({ [key]: [] });
  };

  return (
    <section
      aria-label="Modify search"
      className="justify-center items-center flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-end gap-2">
        {visible.map(({ key, facet, label, searchable }) => (
          <div key={key} className="flex min-w-48 flex-1 items-end gap-1">
            <FacetField
              id={`results-filter-${facet}`}
              facet={facet}
              label={label}
              values={state[key]}
              onChange={(values) => push({ [key]: values })}
              searchable={searchable}
            />
            <button
              type="button"
              aria-label={`Remove filter ${label}`}
              onClick={() => removeField(key)}
              className="px-2 py-1.5"
            >
              ×
            </button>
          </div>
        ))}

        {available.length > 0 && (
          <select
            aria-label="Add Filter"
            value=""
            onChange={(e) => addField(e.target.value as FacetKey)}
            className="rounded border px-2 py-1.5 text-sm"
          >
            <option value="" disabled>
              + Add filter
            </option>
            {available.map((f) => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
          </select>
        )}
      </div>
    </section>
  );
}
