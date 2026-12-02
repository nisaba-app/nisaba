"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import type { Agent, Book } from "@/types";
import {
  ContributorLink,
  CardBadges,
  CardMedia,
  CardOverlayLink,
  DownloadButton,
  getResultCardModel,
  ResultCardActions,
} from "./result-card-shared";

export interface ResultCardProps {
  item: Book | Agent;
  className?: string;
  initialFavourited?: boolean;
}

const downloadCountFormatter = new Intl.NumberFormat("en-US");

function formatDownloadCount(count: number): string {
  return `${downloadCountFormatter.format(count)} ${count === 1 ? "download" : "downloads"}`;
}

/**
 * The wide result card, one for books and one for authors.
 *
 * The two kinds share everything but the media box and the footer: an author
 * has no cover to substitute a portrait for, no download count to show and
 * nothing to download. Those two slots are the only places this card asks what
 * it is holding; the rest is driven by the model.
 */
export function ResultCard({
  item,
  className,
  initialFavourited,
}: ResultCardProps) {
  const model = getResultCardModel(item);
  const isAuthor = model.kind === "author";

  // Local copy so the footer count ticks up right after a download.
  const initialDownloadCount = model.kind === "book" ? model.downloadCount : 0;
  const [downloadCount, setDownloadCount] =
    React.useState(initialDownloadCount);
  const [syncedDownloadCount, setSyncedDownloadCount] =
    React.useState(initialDownloadCount);
  if (syncedDownloadCount !== initialDownloadCount) {
    setSyncedDownloadCount(initialDownloadCount);
    setDownloadCount(initialDownloadCount);
  }

  return (
    <article className={cn("w-full", className)}>
      <Card
        className={cn(
          "relative flex ring-0.5 flex-row items-start gap-4 overflow-hidden rounded-sm bg-card p-5 shadow-xs transition-shadow hover:shadow-md group",
        )}
      >
        {/* Underlying clickable card target — first in tab order */}
        <CardOverlayLink href={model.href} title={model.title} />

        {/* Visual Media: a 1:1.6 cover, or a 1:1 author portrait */}
        <CardMedia
          alt={model.title}
          imageUrl={model.imageUrl}
          ratio={model.mediaRatio}
          fallback="label"
          fallbackLabel={isAuthor ? "No portrait" : "No cover"}
          className="w-36"
        />

        {/* Content Column */}
        <div className="flex flex-1 min-w-0 flex-col gap-3 self-stretch">
          {/* Header: Badges & Direct Card Actions */}
          <CardHeader className="flex flex-row items-start justify-between gap-4 p-0">
            <CardBadges
              langCode={model.langCode}
              discussionCount={model.discussionCount}
            />
            <ResultCardActions
              model={model}
              initialFavourited={initialFavourited}
            />
          </CardHeader>

          {/* Body: Headings, Subtitle, Description & Tag Filters */}
          <CardContent className="flex flex-col gap-3 p-0">
            <div className="min-w-0">
              <h2 className="font-eb-garamond font-semibold text-3xl leading-tight tracking-tight text-foreground truncate">
                {model.title}
              </h2>
              <div className="flex items-baseline gap-1 text-sm leading-snug mt-1">
                {isAuthor ? (
                  // An alias points nowhere, so it reads as plain text.
                  <span className="truncate text-muted-foreground">
                    {model.subtitle}
                  </span>
                ) : (
                  <>
                    <span className="text-muted-foreground">by</span>
                    <ContributorLink
                      label={model.subtitle ?? ""}
                      href={model.subtitleHref}
                      className="max-w-xs"
                    />
                  </>
                )}
              </div>
            </div>

            {model.description && (
              <p className="text-sm text-muted-foreground leading-snug line-clamp-1">
                {model.description}
              </p>
            )}

            {model.tags && model.tags.length > 0 && (
              <div className="flex gap-1.5 flex-wrap">
                {model.tags.map((tag) => (
                  <Link
                    key={`${tag.facet}:${tag.label}`}
                    href={tag.href}
                    aria-label={`Search ${tag.facet} ${tag.label}`}
                    className="relative z-10 inline-flex items-center text-xs font-medium text-foreground px-2 py-0.5 rounded-full h-6 border border-border leading-none bg-background hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {tag.label}
                  </Link>
                ))}
              </div>
            )}
          </CardContent>

          {/* Footer: download count & EPUB download — books only */}
          {model.kind === "book" && (
            <CardFooter className="flex items-end justify-between gap-4 p-0 pt-1 mt-auto">
              <span className="text-xs text-muted-foreground truncate max-w-xs">
                {formatDownloadCount(downloadCount)}
              </span>

              <DownloadButton
                bookId={model.id}
                title={model.title}
                formats={model.formats}
                size="lg"
                onDownloaded={setDownloadCount}
              />
            </CardFooter>
          )}
        </div>
        <div className="pointer-events-none absolute inset-0 rounded-sm ring-2 ring-inset ring-ring opacity-0 peer-focus:opacity-100 transition-opacity z-10" />
      </Card>
    </article>
  );
}
