"use client";

import Link from "next/link";
import {
  ChevronDown,
  Download,
  Heart,
  Link2,
  MessageSquare,
  SquareArrowOutUpRight,
} from "lucide-react";
import { getBookCoverUrl } from "@/lib/search/book-adapter";
import { buildFacetHref, type UrlFacetParam } from "@/lib/search/url-params";
import type { Agent, Book } from "@/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

// --- Types & Data Helpers ---

export type BookFormat = NonNullable<Book["formats"]>[number];

export interface BookCardTag {
  label: string;
  facet: UrlFacetParam;
  href: string;
}

export interface BookCardModel {
  id: number;
  title: string;
  author: string;
  agentId?: number;
  coverUrl?: string;
  bookUrl: string;
  formats: BookFormat[];
}

export function isBook(item: Book | Agent): item is Book {
  return "contributors" in item;
}

export function getBookCardModel(item: Book | Agent): BookCardModel {
  if (isBook(item)) {
    const contributor = item.contributors?.[0];
    return {
      id: item.id,
      title: item.title,
      author: contributor?.author ?? "",
      agentId: contributor?.agentId,
      coverUrl: getBookCoverUrl(item),
      bookUrl: `/books/${item.id}`,
      formats: item.formats ?? [],
    };
  }
  return {
    id: item.id,
    title: item.name,
    author: item.aliases?.[0] ?? "",
    coverUrl: undefined,
    bookUrl: `/books/${item.id}`,
    formats: [],
  };
}

export function buildBookCardTags(book: Book): BookCardTag[] {
  const tag = (label: string, facet: UrlFacetParam): BookCardTag => ({
    label,
    facet,
    href: buildFacetHref(facet, label),
  });

  return [
    ...(book.genre?.filter(Boolean).slice(0, 2) ?? []).map((label) =>
      tag(label, "genre"),
    ),
    ...(book.topics?.filter(Boolean).slice(0, 1) ?? []).map((label) =>
      tag(label, "topic"),
    ),
  ];
}

export async function copyBookPathToClipboard(path: string): Promise<void> {
  const absoluteUrl =
    typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
  try {
    await navigator.clipboard.writeText(absoluteUrl);
  } catch {
    // Clipboard write failures gracefully suppressed
  }
}

// --- Shared Subcomponents ---

export type BookCoverFallback = "label" | "initial";

export function BookCover({
  title,
  coverUrl,
  fallback,
}: {
  title: string;
  coverUrl: string;
  fallback: BookCoverFallback;
}) {
  if (coverUrl) {
    return (
      <img
        src={coverUrl}
        alt={title}
        className="size-full object-cover"
        loading="lazy"
      />
    );
  }

  const initial = title.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="size-full bg-gradient-to-br from-muted to-muted-foreground/20 flex items-center justify-center">
      {fallback === "initial" ? (
        <span
          data-slot="book-cover-placeholder"
          className="font-eb-garamond text-2xl font-medium text-muted-foreground"
        >
          {initial}
        </span>
      ) : (
        <span className="text-xs font-medium text-muted-foreground">
          No cover
        </span>
      )}
    </div>
  );
}

export function BookAuthor({
  author,
  agentId,
  className,
}: {
  author: string;
  agentId?: number;
  className?: string;
}) {
  if (!author) return null;

  if (agentId) {
    return (
      <Link
        href={`/agents/${agentId}`}
        aria-label={`View agent: ${author}`}
        className={cn(
          "relative z-10 inline-flex items-center gap-1 font-medium text-primary hover:underline group/link truncate",
          className,
        )}
      >
        <span className="truncate">{author}</span>
        <SquareArrowOutUpRight
          className="size-3 shrink-0 opacity-60 transition-opacity group-hover/link:opacity-100"
          strokeWidth={2}
        />
      </Link>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-medium text-primary truncate",
        className,
      )}
    >
      <span className="truncate">{author}</span>
      <SquareArrowOutUpRight
        className="size-3 shrink-0 opacity-60"
        strokeWidth={2}
      />
    </span>
  );
}

export function BookBadges({
  langCode,
  discussionCount,
}: {
  langCode?: string;
  discussionCount?: number;
}) {
  if (!langCode && discussionCount === undefined) return null;

  return (
    <div className="flex gap-2 flex-wrap">
      {langCode && (
        <span className="inline-flex items-center bg-primary text-primary-foreground text-xs font-medium px-2 py-0.5 rounded-md h-6 leading-none">
          {langCode.toUpperCase()}
        </span>
      )}
      {discussionCount !== undefined && (
        <span className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-medium px-2 py-0.5 rounded-md h-6 leading-none">
          <MessageSquare className="size-3" strokeWidth={2.5} />
          <span>{discussionCount}</span>
        </span>
      )}
    </div>
  );
}

export function BookActions({ bookUrl }: { bookUrl: string }) {
  return (
    <div
      className="relative z-10 flex items-center gap-2 shrink-0 self-start"
      data-slot="card-action"
    >
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        className="inline-flex size-9 items-center justify-center rounded-sm bg-muted text-foreground hover:bg-muted/80 transition-colors"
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
          void copyBookPathToClipboard(bookUrl);
        }}
        className="inline-flex size-9 items-center justify-center rounded-sm bg-muted text-foreground hover:bg-muted/80 transition-colors"
        aria-label="Copy link"
        title="Copy link"
        type="button"
      >
        <Link2 className="size-5 text-foreground" strokeWidth={2} />
      </button>
    </div>
  );
}

export function BookCardLink({ href, title }: { href: string; title: string }) {
  return (
    <Link
      href={href}
      aria-label={`View ${title}`}
      className="absolute inset-0 z-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    />
  );
}

export function BookDownloadMenu({
  title,
  formats,
  compact = false,
  fullWidth = false,
  className,
}: {
  title: string;
  formats: BookFormat[];
  compact?: boolean;
  fullWidth?: boolean;
  className?: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        aria-label={compact ? `Download ${title}` : undefined}
        className={cn(
          "relative z-10 items-center gap-1.5 bg-primary text-primary-foreground text-xs font-medium rounded-md hover:bg-primary/90 transition-colors h-8",
          // Mutually exclusive layout logic:
          fullWidth
            ? "flex w-full justify-center px-2"
            : compact
              ? "inline-flex w-8 justify-center px-0 shrink-0"
              : "inline-flex px-2 py-1 shrink-0",
          className,
        )}
      >
        <Download className="size-3.5" strokeWidth={2} />
        {!compact && <span>Download</span>}
        <ChevronDown className="size-3.5" strokeWidth={2} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        {formats.length === 0 ? (
          <DropdownMenuItem disabled>No formats available</DropdownMenuItem>
        ) : (
          formats.map((fmt) => (
            <DropdownMenuLinkItem
              key={`${fmt.mimeType}-${fmt.fileUrl}`}
              href={fmt.fileUrl}
              download
              closeOnClick
              onClick={(e) => e.stopPropagation()}
              className="w-full cursor-pointer"
            >
              {fmt.mimeType}
            </DropdownMenuLinkItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
