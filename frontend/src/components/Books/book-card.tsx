"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  Link2,
  SquareArrowOutUpRight,
  Download,
  MessageSquare,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Book } from "@/types";
import { buildFacetHref, type UrlFacetParam } from "@/lib/search/url-params";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

export interface BookCardProps {
  book: Book;
  className?: string;
}

export function BookCard({ book, className }: BookCardProps) {
  const router = useRouter();
  const coverUrl = book.mdCoverImageUrl || book.smCoverImageUrl || "";
  const authorName = book.contributors?.[0]?.author || book.title;
  const agentId = book.contributors?.[0]?.agentId;
  const tags: Array<{ label: string; facet: UrlFacetParam }> = [
    ...(book.genre?.filter(Boolean).slice(0, 2) ?? []).map((label) => ({
      label,
      facet: "genre" as const,
    })),
    ...(book.topics?.filter(Boolean).slice(0, 1) ?? []).map((label) => ({
      label,
      facet: "topic" as const,
    })),
  ];
  const formats = book.formats ?? [];

  // `?id=` on the books endpoint is the primary key and `pgId` is a separate
  // filter, so the two are not interchangeable in this URL.
  const bookUrl = `/books/${book.id}`;
  const absoluteUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${bookUrl}`
      : bookUrl;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(absoluteUrl);
    } catch {
      // ignore
    }
  };

  return (
    <article className={cn("w-full", className)}>
      <Card
        className={cn(
          "relative flex gap-4 overflow-hidden rounded-sm border border-border/50 bg-card p-5 shadow-xs transition-shadow hover:shadow-md",
          "flex-row items-start focus-within:ring-1 focus-within:ring-ring",
        )}
        size="default"
      >
        {/* Cover */}
        <div className="shrink-0 w-36 h-56 overflow-hidden rounded-sm relative">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={book.title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-muted to-muted-foreground/20 flex items-center justify-center">
              <span className="text-xs font-medium text-muted-foreground">
                No cover
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-1 min-w-0 flex-col gap-3 self-stretch">
          <div className="flex items-start justify-between gap-4">
            <CardContent className="flex flex-col gap-3 px-0 pt-0 pb-0 m-0">
              {/* Badges */}
              <div className="flex gap-2 flex-wrap">
                {book.langCode && (
                  <span className="inline-flex items-center gap-1 bg-primary text-primary-foreground text-xs font-medium px-2 py-0.5 rounded-md h-6 leading-none">
                    {book.langCode.toUpperCase()}
                  </span>
                )}
                {book.discussionCount !== undefined && (
                  <span className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-medium px-2 py-0.5 rounded-md h-6 leading-none">
                    <MessageSquare className="size-3" strokeWidth={2.5} />
                    <span>{book.discussionCount}</span>
                  </span>
                )}
              </div>
            </CardContent>

            {/* Actions */}
            <div
              className="relative z-10 flex items-center gap-2 shrink-0 self-start"
              data-slot="card-action"
            >
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm bg-muted text-foreground hover:bg-muted/80 transition-colors"
                aria-label="Favourite"
                title="Favourite"
                type="button"
              >
                <Heart className="size-5 text-foreground" strokeWidth={2} />
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleCopyLink();
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm bg-muted text-foreground hover:bg-muted/80 transition-colors"
                aria-label="Copy link"
                title="Copy link"
                type="button"
              >
                <Link2 className="size-5 text-foreground" strokeWidth={2} />
              </button>
            </div>
          </div>

          <CardHeader className="grid items-start px-0 pt-0 pb-0">
            <div className="min-w-0">
              <h2 className="font-eb-garamond font-semibold text-3xl leading-tight tracking-tight text-foreground truncate">
                {book.title}
              </h2>
              <div className="flex items-baseline gap-1 text-sm leading-snug mt-1">
                <span className="text-muted-foreground">by</span>
                {agentId ? (
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      router.push(`/agents/${agentId}`);
                    }}
                    className="relative z-10 inline-flex items-center gap-0.5 font-medium text-primary hover:underline truncate max-w-xs text-left bg-transparent border-none p-0 cursor-pointer group/link"
                    aria-label={`View agent ${authorName}`}
                  >
                    <span className="truncate">{authorName}</span>
                    <SquareArrowOutUpRight
                      className="size-3 shrink-0 opacity-60 group-hover/link:opacity-100 transition-opacity"
                      strokeWidth={2}
                    />
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-0.5 font-medium text-primary truncate max-w-xs">
                    <span className="truncate">{authorName}</span>
                    <SquareArrowOutUpRight
                      className="size-3 shrink-0 opacity-60"
                      strokeWidth={2}
                    />
                  </span>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-3 px-0 pt-0 pb-0">
            {/* Description */}
            {book.description && (
              <p
                className="text-sm text-muted-foreground leading-snug overflow-hidden text-ellipsis"
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: 1,
                  WebkitBoxOrient: "vertical",
                }}
              >
                {book.description}
              </p>
            )}

            {/* Tags */}
            {tags.length > 0 && (
              <div className="flex gap-1.5 flex-wrap">
                {tags.map((tag) => (
                  <Link
                    key={`${tag.facet}:${tag.label}`}
                    href={buildFacetHref(tag.facet, tag.label)}
                    aria-label={`Search ${tag.facet} ${tag.label}`}
                    className="relative z-10 inline-flex items-center text-xs font-medium text-foreground px-2 py-0.5 rounded-full h-6 border border-border leading-none bg-background hover:bg-muted"
                  >
                    {tag.label}
                  </Link>
                ))}
              </div>
            )}
          </CardContent>

          <CardFooter className="flex items-end justify-between gap-4 px-0 pt-1 pb-0 mt-auto">
            {book.domain && (
              <span className="text-xs text-muted-foreground truncate max-w-xs">
                {book.domain}
              </span>
            )}

            {/* Download dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                className="relative z-10 inline-flex items-center gap-1.5 bg-muted text-foreground text-xs font-medium px-2 py-1 rounded-md hover:bg-muted/80 transition-colors shrink-0 h-8"
              >
                <Download className="size-3.5" strokeWidth={2} />
                <span>Download</span>
                <ChevronDown className="size-3.5" strokeWidth={2} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-40">
                {formats.length === 0 ? (
                  <DropdownMenuItem disabled>
                    No formats available
                  </DropdownMenuItem>
                ) : (
                  formats.map((fmt) => (
                    <DropdownMenuItem key={fmt.mimeType}>
                      <a
                        href={fmt.fileUrl}
                        download
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                        className="block w-full"
                      >
                        {fmt.mimeType}
                      </a>
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </CardFooter>
        </div>

        {/*
            The card's own link to the book, stretched over the whole card.
            Last in paint order, so anything that handles its own click stays
            above it; `relative z-10` on those siblings is what does that.
          */}
        <Link
          href={bookUrl}
          aria-label={`View ${book.title}`}
          className="absolute inset-0 z-0 focus-visible:outline-none"
        />
      </Card>
    </article>
  );
}
