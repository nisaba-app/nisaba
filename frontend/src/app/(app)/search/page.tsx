import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { apiFetch, fetchSearch } from "@/lib/fetch";
import { getServerSession } from "@/lib/auth-client-server";
import { fetchFavourites } from "@/lib/fetch/favourite";
import type { FilterOption } from "@/lib/search/filter-options";
import { resolveOptionLabels } from "@/lib/search/option-labels";
import { MIN_QUERY_LENGTH, normalizeQuery } from "@/lib/search/search-args";
import { getCategoryLabel } from "@/lib/search/request-params";
import {
  buildSearchParams,
  hasSearchIntent,
  parseSearchParams,
  topicIdValues,
} from "@/lib/search/url-params";
import { SearchResultsView } from "./search-view";
import { SearchFilterBar } from "@/components/Search/search-filter-bar";
import type { SearchResponse } from "@/lib/fetch/search";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search",
};

/** Rows per page for a single-category search. */
const RESULTS_PAGE_SIZE = 20;

/**
 * The shape Next.js actually delivers for `searchParams`: repeated params
 * arrive as arrays, absent ones as `undefined`.
 */
type SearchParamsInput = Record<string, string | string[] | undefined>;

function emptyMeta() {
  return { books: null, agents: null, users: null } as const;
}

/**
 * Next.js hands `searchParams` to a page as a plain record, not a
 * `URLSearchParams`, and collapses repeated params into an array. Rebuilding
 * the instance here keeps `parseSearchParams` and `hasSearchIntent` on one
 * input type.
 */
function toSearchParams(input: SearchParamsInput): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const entry of value) params.append(key, entry);
    } else {
      params.set(key, value);
    }
  }
  return params;
}

/**
 * The full search results view.
 *
 * All state lives in the query string, so any result set is a shareable URL
 * and the back button steps through searches rather than through filters.
 */
export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  const params = toSearchParams(await searchParams);
  const state = parseSearchParams(params);

  // `/search` on its own has nothing to show. A `?q=` term or any facet is a
  // real search; `?order=Popular` is a real browse intent despite having no
  // term, so it renders rather than bouncing.
  if (!hasSearchIntent(params)) redirect("/");

  const query = normalizeQuery(state.query);
  const belowMinLength = query.length > 0 && query.length < MIN_QUERY_LENGTH;
  const topicIds = topicIdValues(state.topicValues);

  const topicQuery = new URLSearchParams();
  topicIds.forEach((id) => topicQuery.append("ids", id));

  const [{ data: session }, response, topicLabelsResponse] = await Promise.all([
    getServerSession(await headers()),
    belowMinLength
      ? Promise.resolve(null)
      : fetchSearch(
          buildSearchParams({ ...state, query, pageSize: RESULTS_PAGE_SIZE }),
        ),
    topicIds.length > 0
      ? apiFetch<FilterOption[]>("books/filters/topics", { query: topicQuery })
      : Promise.resolve(null),
  ]);

  // IDs restored from the URL need their labels for the summary; legacy names
  // have nothing to look up and fall through to the raw value.
  const topicLabels =
    topicLabelsResponse?.success && Array.isArray(topicLabelsResponse.data)
      ? topicLabelsResponse.data
      : [];

  const { data: favourites } =
    !belowMinLength && session?.user
      ? await fetchFavourites(session.user.id)
      : { data: undefined };
  const favouritedBookIds = favourites?.map((entry) => entry.bookId) ?? [];

  const envelope: SearchResponse = response ?? {
    data: { books: [], agents: [], users: [] },
    meta: emptyMeta(),
  };

  const title = state.author
    ? `Books by ${state.author}`
    : query.length > 0
      ? `Results for “${query}”`
      : state.order === "Popular"
        ? // "Popular" only has meaning for books; elsewhere it is a browse
          // intent with no better name than the category itself.
          state.category === "All" || state.category === "Books"
          ? "Popular books"
          : getCategoryLabel(state.category)
        : state.category === "All"
          ? "Everything"
          : getCategoryLabel(state.category);

  return (
    <div className="flex flex-col">
      <section>
        <header className="mb-8">
          <h1 className="font-eb-garamond text-3xl leading-tight font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            <CategorySummary state={state} topicLabels={topicLabels} />
          </p>
        </header>

        <SearchFilterBar state={state} className="mb-6" />

        {belowMinLength ? (
          <TooShortNotice query={query} />
        ) : (
          <SearchResultsView
            data={envelope.data}
            meta={envelope.meta}
            state={state}
            favouritedBookIds={favouritedBookIds}
          />
        )}
      </section>
    </div>
  );
}

function CategorySummary({
  state,
  topicLabels,
}: {
  state: ReturnType<typeof parseSearchParams>;
  topicLabels: FilterOption[];
}) {
  const parts: string[] = [];

  if (state.category !== "All") {
    parts.push(getCategoryLabel(state.category));
  }
  if (state.order !== "Relevance" && state.order !== "Popular") {
    parts.push(state.order.toLowerCase());
  }
  if (state.domainValues.length > 0) {
    parts.push(`in ${state.domainValues.join(", ")}`);
  }
  if (state.genreValues.length > 0) {
    parts.push(`· ${state.genreValues.join(", ")}`);
  }
  if (state.topicValues.length > 0) {
    parts.push(
      `· ${resolveOptionLabels(state.topicValues, topicLabels).join(", ")}`,
    );
  }

  return parts.length > 0
    ? parts.join(" ")
    : "Across books, authors and people";
}

function TooShortNotice({ query }: { query: string }) {
  return (
    <p className="text-muted-foreground">
      Keep typing — searches need at least {MIN_QUERY_LENGTH} characters
      {query.length > 0 ? ` (so far: “${query}”)` : ""}.
    </p>
  );
}
