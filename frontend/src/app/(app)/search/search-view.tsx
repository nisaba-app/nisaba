"use client";

import type { SearchData, SearchMeta } from "@ft/shared";
import { ResultCard } from "@/components/Results/result-card";
import { ResultCardCompact } from "@/components/Results/result-card-compact";
import { UserResultRow } from "@/components/Results/user-result-row";
import Pagination from "@/components/Pagination/pagination";
import { Suspense } from "react";
import Link from "next/link";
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
  const user = item as User;
  return (
    <Link href={`/users/${user.id}`} className="flex w-full min-w-0">
      <UserResultRow user={user} className="border-b border-border/40" />
    </Link>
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
      <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {getCategoryLabel(category)}
      </h2>
      <div className="grid grid-cols-2 gap-2 rounded-sm sm:grid-cols-1">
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
      <p className="text-muted-foreground">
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
        <Suspense>
          <Pagination
            page={activeMeta.page}
            totalPages={activeMeta.totalPages}
          />
        </Suspense>
      )}
    </div>
  );
}
