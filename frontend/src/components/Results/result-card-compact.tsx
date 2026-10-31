"use client";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import {
  ContributorLink,
  CardMedia,
  CardOverlayLink,
  DownloadMenu,
  FollowButton,
  getResultCardModel,
} from "./result-card-shared";
import type { Agent, Book } from "@ft/shared";

export interface ResultCardCompactProps {
  item: Book | Agent;
  className?: string;
}

/**
 * The narrow result card, one for books and one for authors.
 *
 * Only what survives at this width: a name, a secondary line, the media and
 * one action. A book keeps its download menu, an author its follow button, in
 * the same bottom slot.
 */
export function ResultCardCompact({ item, className }: ResultCardCompactProps) {
  const model = getResultCardModel(item);
  const isAuthor = model.kind === "author";

  return (
    <article className={cn("w-full h-full", className)}>
      <Card
        className={cn(
          "relative flex ring-0.5 flex-col items-center gap-2.5 overflow-hidden rounded-xs border border-border/40 bg-card p-3 min-h-[290px] pb-14 text-center shadow-xs transition-shadow hover:shadow-md h-full group",
        )}
      >
        {/* Media: 1:1.6 for a book cover, 1:1 for an author portrait */}
        <CardMedia
          alt={model.title}
          imageUrl={model.imageUrl}
          ratio={model.mediaRatio}
          fallback="initial"
          fallbackLabel="No cover"
          className="w-[70%] mt-2 border border-border/40"
        />

        {/* Header: Name & Subtitle */}
        <div className="flex min-w-0 flex-col gap-1 items-center w-full">
          <h3 className="font-eb-garamond text-xl font-semibold leading-snug tracking-tight text-foreground line-clamp-2">
            {model.title}
          </h3>
          {isAuthor ? (
            <span className="text-sm max-w-full truncate text-muted-foreground">
              {model.subtitle}
            </span>
          ) : (
            <ContributorLink
              label={model.subtitle ?? ""}
              href={model.subtitleHref}
              className="text-sm max-w-full justify-center px-1.5 py-0.5 rounded-sm hover:bg-muted"
            />
          )}
        </div>

        {/* Footer: Bottom anchored action */}
        <div className="absolute bottom-3 inset-x-3">
          {isAuthor ? (
            <FollowButton name={model.title} fullWidth />
          ) : (
            <DownloadMenu
              title={model.title}
              formats={model.formats}
              compact
              fullWidth
            />
          )}
        </div>

        <div className="pointer-events-none absolute inset-0 rounded-lg ring-2 ring-inset ring-ring opacity-0 peer-focus:opacity-100 transition-opacity z-10" />

        {/* Underlying clickable card target — painted last so the z-10 controls stack above it */}
        <CardOverlayLink href={model.href} title={model.title} />
      </Card>
    </article>
  );
}
