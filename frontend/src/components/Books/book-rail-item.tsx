"use client";

import Link from "next/link";
import type { Book } from "@/lib/books";
import { getRoutePrefix } from "@/lib/search/request-params";
import { cn } from "@/lib/utils";

const COVER_CLASS =
  "h-53.25 w-35.25 shrink-0 rounded-sm shadow-md transition-all duration-300 ease-out hover:scale-[1.03] hover:-translate-y-1 hover:-rotate-1 hover:shadow-xl";

const LAYOUTS = {
  cover: "w-35.25",
  stacked: "flex w-35.25 flex-col gap-2",
  row: "flex w-full items-center gap-3",
} as const;

export interface BookRailItemProps {
  book: Book;
  showCover?: boolean;
  showTitle?: boolean;
  showAuthor?: boolean;
  layout?: keyof typeof LAYOUTS;
  className?: string;
}

export function BookRailItem({
  book,
  showCover = true,
  showTitle = false,
  showAuthor = false,
  layout = "cover",
  className,
}: BookRailItemProps) {
  const cover =
    showCover &&
    (book.cover ? (
      <img
        src={book.cover}
        alt={book.title}
        className={cn(COVER_CLASS, "object-cover")}
      />
    ) : (
      <span
        aria-hidden="true"
        className={cn(
          COVER_CLASS,
          "flex items-center justify-center bg-muted font-eb-garamond text-2xl text-muted-foreground",
        )}
        data-testid="book-cover-fallback"
      >
        {book.title.trim().charAt(0).toUpperCase() || "?"}
      </span>
    ));

  const meta = (showTitle || showAuthor) && (
    <div className="flex min-w-0 flex-col">
      {showTitle && (
        <div className="p-2">
          <span className="line-clamp-2 wrap-break-word text-center text-sm font-medium text-foreground">
            {book.title}
          </span>
        </div>
      )}
      {showAuthor && (
        <span className="truncate text-xs text-muted-foreground">
          {book.author}
        </span>
      )}
    </div>
  );

  if (!cover && !meta) return null;

  const content = (
    <div className={cn("shrink-0", LAYOUTS[layout], className)}>
      {cover}
      {meta}
    </div>
  );

  if (book.id === undefined) return content;

  return (
    <Link
      href={`${getRoutePrefix("Books")}/${book.id}`}
      aria-label={showTitle ? undefined : book.title}
      className="shrink-0 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {content}
    </Link>
  );
}
