"use client";

import { useDebounce } from "@/lib/hooks/use-debounce";
import {
  buildSearchHref,
  parseSearchParams,
  SearchUrlState,
} from "@/lib/search/url-params";
import { useRouter, useSearchParams } from "next/navigation";
import React, { use } from "react";
import { set } from "zod";
import { SEARCH_DEBOUNCE_MS } from "./search-store";
import { keyboard } from "@testing-library/user-event/dist/cjs/keyboard/index.js";

type FacetKey =
  "domainValues" | "genreValues" | "topicValues" | "langCodeValues";

const FIELDS: ReadonlyArray<{ key: FacetKey; label: string }> = [
  { key: "domainValues", label: "domain" },
  { key: "genreValues", label: "genres" },
  { key: "topicValues", label: "topics" },
  { key: "langCodeValues", label: "languages" },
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

  // ---- Texto con debounce ----
  const [text, setText] = React.useState(state.query);
  const [lastUrlQuery, setLastUrlQuery] = React.useState(state.query);
  if (lastUrlQuery !== state.query) {
    setLastUrlQuery(state.query);
    setText(state.query);
  }

  const debouncedText = useDebounce(text.trim(), SEARCH_DEBOUNCE_MS);
  React.useEffect(() => {
    // Solo empuja si el usuario escribió algo distinto a lo que ya hay en la URL.
    if (debouncedText !== stateRef.current.query) {
      push({ query: debouncedText });
    }
  }, [debouncedText, push]);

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
    <section aria-label="Refinar búsqueda" className="flex flex-col gap-3">
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Buscar libros, agentes, usuarios…"
        className="rounded border px-3 py-2"
      />

      <div className="flex flex-wrap items-center gap-2">
        {visible.map(({ key, label }) => (
          <div
            key={key}
            className="flex items-center gap-1 rounded border px-2 py-1"
          >
            <span className="text-sm font-medium">{label}:</span>
            <CommaListInput
              value={state[key]}
              onCommit={(values) => push({ [key]: values })}
            />
            <button
              type="button"
              aria-label={`Quitar filtro ${label}`}
              onClick={() => removeField(key)}
            >
              ×
            </button>
          </div>
        ))}

        {available.length > 0 && (
          <select
            aria-label="Añadir filtro"
            value=""
            onChange={(e) => addField(e.target.value as FacetKey)}
            className="rounded border px-2 py-1 text-sm"
          >
            <option value="" disabled>
              + Añadir filtro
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

function CommaListInput({
  value,
  onCommit,
}: {
  value: readonly string[];
  onCommit: (v: string[]) => void;
}) {
  const joined = value.join(", ");
  const [draft, setDraft] = React.useState(joined);
  const [lastJoined, setLastJoined] = React.useState(joined);
  if (lastJoined !== joined) {
    setLastJoined(joined);
    setDraft(joined);
  }
  return (
    <input
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() =>
        onCommit(
          draft
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        )
      }
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      className="w-32 bg-transparent text-sm outline-none"
    />
  );
}
