"use client";

import { useEffect, useState, useId } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { cn, formatRelativeDate } from "@/lib/utils";
import {
  buildDiscussionListQuery,
  DISCUSSION_ORDERS,
  DISCUSSION_ORDER_LIST,
  DISCUSSION_PAGE_SIZE,
  type DiscussionOrder,
} from "@/lib/discussions/order";
import { Card, CardContent } from "@/components/ui/card";
import Avatar from "@/components/Avatar/avatar";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, MessagesSquare } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CreateDiscussionDialog } from "./create-discussion-dialog";
import { fetchDiscussions, createDiscussion } from "@/lib/fetch/discussions";
import type { CreateDiscussion } from "@/schemas";
import type { DiscussionWithUser } from "@/types";
import Pagination from "@/components/Pagination/Pagination";

const SEARCH_DEBOUNCE_MS = 300;
const PAGE_SIZE = DISCUSSION_PAGE_SIZE;

// Identity of a listing request. The component keeps the last settled
// result and uses this key to know whether that result still matches the
// current inputs (i.e. whether it is up to date or stale/in flight).
function listRequestKey(input: {
  bookId: string;
  order: DiscussionOrder;
  q: string;
  page: number;
  revision: number;
}) {
  return `${input.bookId}|${input.q.trim()}|${input.order}|${input.page}|${input.revision}`;
}

type SettledListing = {
  key: string;
  status: "success" | "error";
  items: DiscussionWithUser[];
  totalPages: number;
};

function DiscussionRow({ item }: { item: DiscussionWithUser }) {
  return (
    <Card className="relative rounded-none ring-0 bg-muted/10 p-5 shadow-none transition-colors has-[[data-row-overlay]:hover]:bg-muted/20">
      {/* Row-wide click target — first in tab order */}
      <Link
        href={`/discussions/${item.id}`}
        aria-label={`View discussion: ${item.title}`}
        data-row-overlay
        className="absolute inset-0 z-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      />
      <CardContent className="flex flex-col gap-2 p-0">
        <div className="flex items-center justify-between gap-2">
          <h3 className="min-w-0 flex-1 truncate text-xl font-regular group-has-[[data-row-overlay]:hover]/card:underline">
            {item.title}
          </h3>
          <Badge
            variant="default"
            className="text-xs flex shrink-0 gap-1 rounded-sm"
            data-icon="inline-start"
            aria-label={`${item.commentCount} comments`}
          >
            <MessageSquare />
            {item.commentCount}
          </Badge>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Avatar user={item.user ?? {}} size="sm" />
          {item.userId ? (
            <Link
              href={`/users/${item.userId}`}
              className="relative z-10 rounded-xs font-bold text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
            >
              {item.user?.name}
            </Link>
          ) : (
            <span className="font-bold">{item.user?.name}</span>
          )}
          <span>•</span>
          <span>{formatRelativeDate(item.createdAt)}</span>
        </div>
      </CardContent>
    </Card>
  );
}

export function BookDiscussions({
  items: initialItems,
  bookId,
  order: initialOrder,
  searchQuery: initialSearchQuery,
  page: initialPage,
  totalPages: initialTotalPages,
}: {
  items: DiscussionWithUser[];
  bookId: string;
  order: DiscussionOrder;
  searchQuery: string;
  page: number;
  totalPages: number;
}) {
  const [search, setSearch] = useState(initialSearchQuery);
  const debouncedSearch = useDebounce(search, SEARCH_DEBOUNCE_MS);

  const [order, setOrder] = useState(initialOrder);
  const [page, setPage] = useState(initialPage);
  const [revision, setRevision] = useState(0);

  // `settled` stores the response together with the request key it belongs
  // to. Loading/error are derived from whether the current key has settled
  // yet, so the effect never has to synchronously flip a loading state.
  const requestKey = listRequestKey({
    bookId,
    order,
    q: debouncedSearch,
    page,
    revision,
  });
  const [settled, setSettled] = useState<SettledListing>({
    key: listRequestKey({
      bookId,
      order: initialOrder,
      q: initialSearchQuery,
      page: initialPage,
      revision: 0,
    }),
    status: "success",
    items: initialItems,
    totalPages: initialTotalPages,
  });

  const settledIsCurrent = settled.key === requestKey;
  const isError = settledIsCurrent && settled.status === "error";

  const items = settled.items;
  const totalPages = settled.totalPages;
  const isLoading = !settledIsCurrent;

  const searchFieldId = useId();
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;
    const key = requestKey;
    const query = buildDiscussionListQuery({ order, q: debouncedSearch, page });
    query.set("pageSize", String(PAGE_SIZE));

    fetchDiscussions(bookId, query).then((res) => {
      if (cancelled) return;
      if (!res.success) {
        setSettled({ key, status: "error", items: [], totalPages: 1 });
        return;
      }
      setSettled({
        key,
        status: "success",
        items: res.data ?? [],
        totalPages: res.meta?.totalPages ?? 1,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [bookId, debouncedSearch, order, page, requestKey]);

  useEffect(() => {
    const params = buildDiscussionListQuery({
      order,
      q: debouncedSearch,
      page,
    });
    const searchString = params.toString();
    window.history.replaceState(
      null,
      "",
      searchString ? `${pathname}?${searchString}` : pathname,
    );
  }, [pathname, order, debouncedSearch, page]);

  function onOrderChange(nextOrder: DiscussionOrder) {
    setOrder(nextOrder);
    setPage(1);
  }

  function onPageChange(p: number) {
    setPage(p);
  }

  async function handleCreateDiscussion(formData: CreateDiscussion) {
    const { error } = await createDiscussion(bookId, formData);
    if (error)
      return { error: error.message || "Could not create the discussion" };
    setPage(1);
    setRevision((k) => k + 1);
    return {};
  }

  return (
    <div className="flex flex-col gap-0">
      <header className="flex flex-col gap-3 px-4 py-4 tablet:flex-row tablet:flex-wrap tablet:items-center tablet:justify-between tablet:gap-x-2 tablet:gap-y-3">
        <div className="flex items-center gap-2 min-w-0">
          <MessagesSquare
            className="size-5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <h2 className="min-w-0 truncate font-eb-garamond text-2xl font-medium tracking-normal text-foreground">
            Discussions
          </h2>
        </div>
        <CreateDiscussionDialog onSubmit={handleCreateDiscussion} />
      </header>
      <Separator />
      <div className="flex flex-col gap-2 px-4 pt-4 pb-4 tablet:flex-row desktop:flex-row tablet:items-center desktop:items-center tablet:justify-between desktop:justify-between tablet:gap-2 desktop:gap-2">
        <div className="w-full tablet:flex-1 desktop:flex-1 tablet:min-w-0 desktop:min-w-0">
          <label htmlFor={searchFieldId} className="sr-only">
            Search discussions
          </label>
          <Input
            id={searchFieldId}
            type="search"
            placeholder="Search discussions..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-sm border bg-background px-2.5 text-sm focus-visible:border-ring focus-visible:ring-1! focus-visible:ring-ring"
          />
        </div>
        <div className="w-full tablet:w-auto desktop:w-auto tablet:shrink-0 desktop:shrink-0">
          <Select
            value={order}
            onValueChange={(value) => onOrderChange(value as DiscussionOrder)}
          >
            <label htmlFor="discussions-order" className="sr-only">
              Order by
            </label>
            <SelectTrigger
              id="discussions-order"
              className="w-full tablet:w-44 desktop:w-44 h-9 rounded-sm border bg-background px-2.5 text-sm focus-visible:border-ring focus-visible:ring-1! focus-visible:ring-ring"
            >
              <SelectValue placeholder="Sort by">
                {DISCUSSION_ORDERS[order].label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Order by</SelectLabel>
                {DISCUSSION_ORDER_LIST.map((value) => (
                  <SelectItem key={value} value={value}>
                    {DISCUSSION_ORDERS[value].label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className={cn("flex flex-col px-4", totalPages <= 1 && "pb-4")}>
        <div className="rounded-sm border divide-y">
          {!isError && items.length > 0 ? (
            <>
              {/* Subtle in-flight hint while previous rows stay visible. */}
              {isLoading && (
                <p className="px-4 py-2 text-center text-xs text-muted-foreground">
                  Loading discussions...
                </p>
              )}
              {items.map((item) => (
                <DiscussionRow key={item.id} item={item} />
              ))}
            </>
          ) : (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              {isError
                ? "Could not load discussions. Try again in a moment."
                : isLoading
                  ? "Loading discussions..."
                  : search.trim()
                    ? "No discussions match your search."
                    : "No discussions yet. Start the first one!"}
            </p>
          )}
        </div>
      </div>
      {!isLoading && totalPages > 1 && (
        <div className="flex justify-center py-4">
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
}
