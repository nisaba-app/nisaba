"use client";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import {
  BookAuthor,
  BookCardLink,
  BookCover,
  BookDownloadMenu,
  getBookCardModel,
} from "./book-card-shared";
import type { Agent, Book } from "@/types";

export interface BookCardCompactProps {
  item: Book | Agent;
  className?: string;
}

export function BookCardCompact({ item, className }: BookCardCompactProps) {
  const model = getBookCardModel(item);
  const { title, author, agentId, formats, bookUrl, coverUrl } = model;

  return (
    <article className={cn("w-full h-full", className)}>
      <Card
        className={cn(
          "relative flex flex-col items-center gap-2.5 overflow-hidden rounded-lg border border-border/40 bg-card p-3 min-h-[290px] pb-14 text-center shadow-xs transition-shadow hover:shadow-md h-full",
        )}
      >
        {/* Header: Title & Author Link */}
        <div className="flex min-w-0 flex-col gap-1 items-center w-full">
          <h3 className="font-eb-garamond text-xl font-semibold leading-snug tracking-tight text-foreground line-clamp-2">
            {title}
          </h3>
          <BookAuthor
            author={author}
            agentId={agentId}
            className="text-sm max-w-full justify-center px-1.5 py-0.5 rounded-sm hover:bg-muted"
          />
        </div>

        {/* Cover: Ratio standard aspect-[1/1.6] */}
        <div className="relative w-full overflow-hidden border border-border/40 rounded-sm mt-auto aspect-[1/1.6]">
          <BookCover
            title={title}
            coverUrl={coverUrl ?? ""}
            fallback="initial"
          />
        </div>

        {/* Footer: Bottom anchored download menu */}
        <div className="absolute bottom-3 inset-x-3">
          <BookDownloadMenu title={title} formats={formats} compact fullWidth />
        </div>

        {/* Underlying clickable card target */}
        <BookCardLink href={bookUrl} title={title} />
      </Card>
    </article>
  );
}
