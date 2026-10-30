"use client";

import type { SearchData, SearchMeta } from "@ft/shared";
import { ResultCard } from "@/components/Results/result-card";
import { ResultCardCompact } from "@/components/Results/result-card-compact";
import Pagination from "@/components/Pagination/Pagination";
import {
  CATEGORY_CONFIG,
  ENTITY_CATEGORIES,
  getCategoryLabel,
  type EntityCategory,
} from "@/lib/search/request-params";
import type { SearchUrlState } from "@/lib/search/url-params";
import type { Agent, Book, User } from "@/types";

export interface SearchResultsViewProps {
  data: SearchData<Book, Agent, User>;
  meta: SearchMeta;
  state: SearchUrlState;
  favouritedBookIds?: number[];
}

type Item = Book | Agent | User;

function CardAtBothWidths({
  compact,
  full,
}: {
  compact: React.ReactNode;
  full: React.ReactNode;
}) {
  return (
    <>
      <div className="sm:hidden">{compact}</div>
      <div className="hidden sm:block">{full}</div>
    </>
  );
}

function ItemRow({
  item,
  category,
  favouritedBookIds = [],
}: {
  item: Item;
  category: EntityCategory;
  favouritedBookIds?: number[];
}) {
  // Books and authors share one card; each row picks its layout from the API
  // shape it was handed.
  if (category === "Books" || category === "Authors") {
    const result = item as Book | Agent;
    return (
      <CardAtBothWidths
        compact={<ResultCardCompact item={result} />}
        full={
          <ResultCard
            item={result}
            initialFavourited={favouritedBookIds.includes(result.id)}
          />
        }
      />
    );
  }
  return <UserRow user={item as User} />;
}

function UserRow({ user }: { user: User }) {
  const name = user.fullName || user.name || user.email || "Unknown";
  return (
    <div className="flex items-center gap-3 border-b border-border/40 px-2 py-3">
      {user.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.image}
          alt=""
          className="h-10 w-10 shrink-0 rounded-full object-cover"
        />
      ) : (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm">
          {name.charAt(0).toUpperCase()}
        </div>
      )}
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{name}</p>
        {user.role ? (
          <p className="truncate text-xs text-muted-foreground">{user.role}</p>
        ) : null}
      </div>
    </div>
  );
}

function BucketSection({
  category,
  items,
  favouritedBookIds,
}: {
  category: EntityCategory;
  items: Item[];
  favouritedBookIds?: number[];
}) {
  if (items.length === 0) return null;
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-[13px] font-medium uppercase tracking-wide text-[#737373]">
        {getCategoryLabel(category)}
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-1 rounded-sm gap-2">
        {items.map((item, idx) => (
          <ItemRow
            key={`${category}:${"id" in item ? String(item.id) : idx}`}
            item={item}
            category={category}
            favouritedBookIds={favouritedBookIds}
          />
        ))}
      </div>
    </section>
  );
}

/**
 * Renders one envelope. In the aggregate panel every non-empty bucket is
 * shown; for a single category only that bucket has rows.
 */
export function SearchResultsView({
  data,
  meta,
  state,
  favouritedBookIds = [],
}: SearchResultsViewProps) {
  const { category } = state;
  const isAggregate = category === "All";
  const categories: readonly EntityCategory[] = isAggregate
    ? ENTITY_CATEGORIES
    : [category];

  const rowsFor = (target: EntityCategory): Item[] =>
    (data[CATEGORY_CONFIG[target].resultsKey] ?? []) as Item[];

  const total = categories.reduce(
    (sum, target) => sum + rowsFor(target).length,
    0,
  );

  if (total === 0) {
    return (
      <p className="text-[#737373]">
        No results{state.query ? ` for “${state.query}”` : ""}.
      </p>
    );
  }

  // Paging only exists in single-category mode: in the aggregate panel each
  // bucket is a capped slice, not a page of one list.
  const activeMeta = isAggregate
    ? null
    : meta[CATEGORY_CONFIG[category].resultsKey];

  return (
    <div>
      {categories.map((target) => (
        <BucketSection
          key={target}
          category={target}
          items={rowsFor(target)}
          favouritedBookIds={favouritedBookIds}
        />
      ))}

      {activeMeta && activeMeta.totalPages > 1 && (
        <Pagination page={activeMeta.page} totalPages={activeMeta.totalPages} />
      )}
    </div>
  );
}
