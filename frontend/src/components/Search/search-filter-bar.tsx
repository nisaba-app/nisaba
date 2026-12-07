"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ListFilter } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useVisibleNavBottom } from "@/lib/hooks/use-visible-nav-bottom";
import { buildSearchHref, type SearchUrlState } from "@/lib/search/url-params";
import { cn } from "@/lib/utils";
import { FacetField, type FacetName } from "./facet-field";

type FacetKey = "domainValues" | "genreValues" | "topicValues";

/** Categorías que admiten filtros; el resto no muestra la barra. */
const FILTERABLE_CATEGORIES: readonly string[] = ["Books", "Authors"];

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

export function SearchFilterBar({
  state,
  className,
}: {
  // Estado `/search` parseado
  state: SearchUrlState;
  className?: string;
}) {
  const router = useRouter();

  // `draft` copia local de `state`; `setDraft` aplica el cambio al instante y re-sincroniza.
  const stateKey = JSON.stringify(state);
  const [draft, setDraft] = React.useState<SearchUrlState>(state);
  const [seenKey, setSeenKey] = React.useState(stateKey);

  if (seenKey !== stateKey) {
    setSeenKey(stateKey);
    setDraft(state);
  }

  const update = (patch: Partial<SearchUrlState>) => {
    // Si cambia el criterio se invalida la paginación
    const next: SearchUrlState = {
      ...draft,
      ...patch,
      page: undefined,
    };
    setDraft(next);
    router.replace(buildSearchHref(next), { scroll: false });
  };

  const setFacet = (key: FacetKey, values: string[]) =>
    update({ [key]: values } as Partial<SearchUrlState>);

  const activeCount = FIELDS.reduce(
    (total, field) => total + draft[field.key].length,
    0,
  );

  // ---- Campos visibles ----
  const [added, setAdded] = React.useState<FacetKey[]>([]);
  const visible = FIELDS.filter(
    (field) => draft[field.key].length > 0 || added.includes(field.key),
  );
  const available = FIELDS.filter(
    (field) => draft[field.key].length === 0 && !added.includes(field.key),
  );

  const addField = (key: FacetKey) =>
    setAdded((previous) => [...previous, key]);

  const removeField = (key: FacetKey) => {
    setAdded((previous) => previous.filter((value) => value !== key));
    if (draft[key].length > 0) setFacet(key, []);
  };

  // ---- Campos disponibles ----
  const [open, setOpen] = React.useState(activeCount > 0);
  const panelId = React.useId();

  const navBottom = useVisibleNavBottom("var(--header-height)");

  const gap = 4;
  const top =
    typeof navBottom === "number"
      ? navBottom + gap
      : `calc(${navBottom} + ${gap / 16}rem)`;

  if (!FILTERABLE_CATEGORIES.includes(state.category)) return null;

  return (
    <div
      data-slot="search-filter-bar"
      className={cn(
        "sticky z-30 rounded-sm border border-border bg-card px-2 py-2 text-card-foreground shadow-xs",
        className,
      )}
      style={{ top }}
    >
      <div className="flex flex-col gap-2 desktop:flex-row desktop:items-start">
        <Button
          type="button"
          variant="secondary"
          size="lg"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className="w-full justify-center desktop:w-auto desktop:shrink-0"
        >
          <ListFilter aria-hidden="true" />
          {open ? "Hide filters" : "Modify search"}
          {activeCount > 0 && (
            <>
              <Badge
                variant="outline"
                size="sm"
                aria-hidden="true"
                className="ml-0.5"
              >
                {activeCount}
              </Badge>
              <span className="sr-only">
                {activeCount} {activeCount === 1 ? "filter" : "filters"} active
              </span>
            </>
          )}
        </Button>

        <div
          id={panelId}
          role="group"
          aria-label="Search filters"
          className={cn("min-w-0 desktop:flex-1", !open && "hidden")}
        >
          <div className="grid grid-cols-1 items-stretch gap-4 desktop:flex desktop:flex-wrap desktop:items-start">
            {visible.map(({ key, facet, label, searchable }) => (
              <FacetField
                key={key}
                id={`results-filter-${facet}`}
                facet={facet}
                label={label}
                values={draft[key]}
                onChange={(values) => setFacet(key, values)}
                onRemoveField={() => removeField(key)}
                searchable={searchable}
              />
            ))}

            {available.length > 0 && (
              <Select
                value=""
                onValueChange={(value) => addField(value as FacetKey)}
              >
                <SelectTrigger
                  aria-label="Add filter"
                  className="w-full desktop:w-fit"
                >
                  <SelectValue placeholder="+ Add filter" />
                </SelectTrigger>
                <SelectContent>
                  {available.map((field) => (
                    <SelectItem key={field.key} value={field.key}>
                      {field.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
