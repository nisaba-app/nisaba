"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import type { BookSummary } from "./book-summary";

const SIZES = {
  header: {
    cover: "h-12 w-8 tablet:h-15 tablet:w-10 desktop:h-18 desktop:w-12",
    initial:
      "h-12 w-8 text-lg tablet:h-15 tablet:w-10 tablet:text-xl desktop:h-18 desktop:w-12 desktop:text-2xl",
    title:
      "truncate text-sm font-medium text-foreground tablet:text-base desktop:text-lg",
    author:
      "truncate text-xs text-muted-foreground tablet:text-sm desktop:text-base",
    actions: "gap-2 tablet:gap-3",
  },
  row: {
    cover: "h-12 w-8",
    initial: "h-12 w-8 text-lg",
    title: "truncate text-sm font-medium text-foreground",
    author: "truncate text-xs text-muted-foreground",
    actions: "gap-2",
  },
} as const;

export interface BookSummaryRowProps {
  summary: BookSummary;
  /** Controls stacked above the overlay link or button. */
  actions?: React.ReactNode;
  /** A stretched link or button, first in tab order. */
  children?: React.ReactNode;
  size?: keyof typeof SIZES;
  headingLevel?: "h2" | "h3";
  className?: string;
}

/**
 * The shared book identity strip: cover, title, author and optional actions.
 * It has no positioning, visibility or navigation of its own — each consumer
 * supplies the surface styling and the overlay control that suits it.
 */
export function BookSummaryRow({
  summary,
  actions,
  children,
  size = "row",
  headingLevel: Heading = "h3",
  className,
}: BookSummaryRowProps) {
  const scale = SIZES[size];
  const initial = summary.title.trim().charAt(0).toUpperCase() || "?";

  return (
    <div
      className={cn(
        "group/row relative flex w-full items-center gap-3",
        className,
      )}
      data-slot="book-summary-row"
    >
      {children}

      {summary.coverUrl ? (
        <img
          src={summary.coverUrl}
          alt={summary.title}
          className={cn("shrink-0 rounded-sm object-cover", scale.cover)}
          loading="lazy"
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "flex shrink-0 items-center justify-center rounded-sm bg-muted font-eb-garamond text-muted-foreground",
            scale.initial,
          )}
          data-slot="card-media-placeholder"
        >
          {initial}
        </span>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Heading
          className={cn(
            "group-has-[[data-row-overlay]:hover]/row:underline",
            scale.title,
          )}
        >
          {summary.title}
        </Heading>
        {summary.author ? (
          <p className={scale.author}>{summary.author}</p>
        ) : null}
      </div>

      {actions ? (
        <div
          className={cn(
            "relative z-10 flex shrink-0 items-center",
            scale.actions,
          )}
        >
          {actions}
        </div>
      ) : null}
    </div>
  );
}
