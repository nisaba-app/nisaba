"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Download,
  Heart,
  HeartMinus,
  HeartPlus,
  Link2,
  MessageSquare,
  SquareArrowOutUpRight,
  User,
  UserMinus,
  UserPlus,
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

export interface ResultCardTag {
  label: string;
  facet: UrlFacetParam;
  href: string;
}

/**
 * The one card's row, independent of what is being shown.
 *
 * A book and an author differ in media shape, primary action and footer, but
 * they are the same card: a media box, a title, a secondary line, an optional
 * description, an optional tag row, and one stretched link to the entity.
 * Everything the two kinds genuinely share lives here; what they do not share
 * is added by the per-kind model below.
 */
interface ResultCardBase {
  id: number;
  /** The entity's own name: a book title, an author name. */
  title: string;
  /** Secondary line: the contributor of a book, the alias of an author. */
  subtitle?: string;
  /** Only a book links its secondary line: the contributor has an agent. */
  subtitleHref?: string;
  /** Where the stretched card link points: `/books/:id` or `/agents/:id`. */
  href: string;
  imageUrl?: string;
  description?: string;
  mediaRatio: ResultCardRatio;
  /** Header badges. Authors carry neither today, so both stay unset. */
  langCode?: string;
  discussionCount?: number;
  /** Facet pills. Authors have no genres or topics, so they stay unset. */
  tags?: ResultCardTag[];
}

/** `portrait` is the 1:1.6 book cover; `square` is the 1:1 author portrait. */
export type ResultCardRatio = "portrait" | "square";

export interface BookResultModel extends ResultCardBase {
  kind: "book";
  mediaRatio: "portrait";
  domain?: string;
  formats: BookFormat[];
}

/**
 * An author is the same card with a square portrait, a follow action and no
 * footer. Everything the base already carries — title, alias, description,
 * image — it fills from the agent itself.
 */
export interface AuthorResultModel extends ResultCardBase {
  kind: "author";
  mediaRatio: "square";
}

export type ResultCardModel = BookResultModel | AuthorResultModel;

function isBook(item: Book | Agent): item is Book {
  return "contributors" in item;
}

export function toBookResultModel(book: Book): BookResultModel {
  const contributor = book.contributors?.[0];
  return {
    kind: "book",
    id: book.id,
    title: book.title,
    subtitle: contributor?.author ?? "",
    subtitleHref: contributor?.agentId
      ? `/agents/${contributor.agentId}`
      : undefined,
    href: `/books/${book.id}`,
    imageUrl: getBookCoverUrl(book),
    description: book.description ?? undefined,
    mediaRatio: "portrait",
    langCode: book.langCode ?? undefined,
    discussionCount: book.discussionCount,
    tags: buildBookTags(book),
    domain: book.domain ?? undefined,
    formats: book.formats ?? [],
  };
}

export function toAuthorResultModel(agent: Agent): AuthorResultModel {
  return {
    kind: "author",
    id: agent.id,
    title: agent.name,
    subtitle: agent.aliases?.[0] ?? undefined,
    href: `/agents/${agent.id}`,
    imageUrl: agent.image ?? undefined,
    // The bio is the only prose an agent carries today, and it stands in for
    // the description slot a real author description would fill later.
    description: agent.bio ?? undefined,
    mediaRatio: "square",
  };
}

export function getResultCardModel(item: Book | Agent): ResultCardModel {
  return isBook(item) ? toBookResultModel(item) : toAuthorResultModel(item);
}

export function buildBookTags(book: Book): ResultCardTag[] {
  const tag = (label: string, facet: UrlFacetParam): ResultCardTag => ({
    label,
    facet,
    href: buildFacetHref(facet, label),
  });

  return [
    ...(book.domain ? [book.domain] : []).map((label) => tag(label, "domain")),
    ...(book.genre?.filter(Boolean).slice(0, 2) ?? []).map((label) =>
      tag(label, "genre"),
    ),
    ...(book.topics?.filter(Boolean).slice(0, 1) ?? []).map((label) =>
      tag(label, "topic"),
    ),
  ];
}

export async function copyPathToClipboard(path: string): Promise<void> {
  const absoluteUrl =
    typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
  try {
    await navigator.clipboard.writeText(absoluteUrl);
  } catch {
    // Clipboard write failures gracefully suppressed
  }
}

// --- Shared Subcomponents ---

/** `label` is the muted "No cover" / "No portrait" box; `initial` a letter. */
export type CardMediaFallback = "label" | "initial";

const MEDIA_RATIO_CLASS: Record<ResultCardRatio, string> = {
  portrait: "aspect-[1/1.6]",
  square: "aspect-square",
};

/**
 * The media box. Its shape comes from the model, so an author's portrait is
 * 1:1 without either card having to know what it is holding.
 */
export function CardMedia({
  alt,
  imageUrl,
  ratio,
  fallback,
  fallbackLabel,
  className,
}: {
  alt: string;
  imageUrl?: string;
  ratio: ResultCardRatio;
  fallback: CardMediaFallback;
  fallbackLabel: string;
  /** The card's own box sizing; the ratio comes from the model. */
  className?: string;
}) {
  const shape = cn(
    "shrink-0 overflow-hidden rounded-sm relative pointer-events-none",
    MEDIA_RATIO_CLASS[ratio],
    className,
  );

  if (imageUrl) {
    return (
      <div className={shape} data-slot="card-media">
        <img
          src={imageUrl}
          alt={alt}
          className="size-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  const initial = alt.trim().charAt(0).toUpperCase() || "?";
  return (
    <div
      className={cn(
        shape,
        "bg-gradient-to-br from-muted to-muted-foreground/20 flex items-center justify-center",
      )}
      data-slot="card-media"
    >
      {fallback === "initial" ? (
        <span
          data-slot="card-media-placeholder"
          className="font-eb-garamond text-2xl font-medium text-muted-foreground"
        >
          {initial}
        </span>
      ) : (
        <span
          data-slot="card-media-placeholder"
          className="text-xs font-medium text-muted-foreground"
        >
          {fallbackLabel}
        </span>
      )}
    </div>
  );
}

/**
 * The `by <name>` line of a book. A contributor with an agent routes to it;
 * a contributor without one is plain text, with nothing to click.
 */
export function ContributorLink({
  label,
  href,
  className,
}: {
  label: string;
  href?: string;
  className?: string;
}) {
  if (!label) return null;

  if (href) {
    return (
      <Link
        href={href}
        aria-label={`View agent: ${label}`}
        className={cn(
          "relative z-10 inline-flex items-center gap-1 font-medium text-primary hover:underline group/link truncate focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
          className,
        )}
      >
        <span className="truncate">{label}</span>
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
      <span className="truncate">{label}</span>
      <SquareArrowOutUpRight
        className="size-3 shrink-0 opacity-60"
        strokeWidth={2}
      />
    </span>
  );
}

export function CardBadges({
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
        <span className="inline-flex items-center bg-primary text-primary-foreground text-xs font-medium px-2 py-0.5 rounded-sm h-6 leading-none">
          {langCode.toUpperCase()}
        </span>
      )}
      {discussionCount !== undefined && (
        <span className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-medium px-2 py-0.5 rounded-sm h-6 leading-none">
          <MessageSquare className="size-3" strokeWidth={2.5} />
          <span>{discussionCount}</span>
        </span>
      )}
    </div>
  );
}

/**
 * Follow, for an author whose work the reader wants to keep an eye on.
 *
 * The toggle is local for now: there is no follow endpoint to call, so this
 * mirrors Favourite as a stub that must still stop the click before it reaches
 * the stretched link underneath. `fullWidth` fills the compact card's bottom
 * slot, where it carries its label the way the download menu does.
 */
export function FollowButton({
  name,
  fullWidth = false,
}: {
  name: string;
  fullWidth?: boolean;
}) {
  const [following, setFollowing] = useState(false);
  const [hovered, setHovered] = useState(false);

  const Icon = following
    ? hovered
      ? UserMinus
      : User
    : hovered
      ? UserPlus
      : User;

  const filled = following && !hovered;
  const label = following ? "Following" : "Follow";

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setFollowing((value) => !value);
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "relative z-10 items-center gap-1.5 rounded-sm transition-colors h-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
        fullWidth
          ? "flex w-full justify-center px-2 bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90"
          : cn(
              "inline-flex size-9 justify-center shrink-0",
              following
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-foreground hover:bg-muted/80",
            ),
      )}
      aria-label={`${following ? "Unfollow" : "Follow"} ${name}`}
      aria-pressed={following}
      title={label}
      type="button"
    >
      <Icon
        className={fullWidth ? "size-3.5" : "size-5"}
        strokeWidth={filled ? 0 : 2}
        fill={filled ? "currentColor" : "none"}
      />
      {fullWidth && <span>{label}</span>}
    </button>
  );
}

function FavouriteButton({ name }: { name: string }) {
  const [favourited, setFavourited] = useState(false);
  const [hovered, setHovered] = useState(false);

  const Icon = favourited
    ? hovered
      ? HeartMinus
      : Heart
    : hovered
      ? HeartPlus
      : Heart;

  const filled = favourited && !hovered;

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setFavourited((v) => !v);
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "relative z-10 inline-flex size-9 items-center justify-center rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
        favourited
          ? "bg-primary text-primary-foreground"
          : "bg-muted text-foreground hover:bg-muted/80",
      )}
      aria-label={favourited ? `Unfavourite ${name}` : `Favourite ${name}`}
      aria-pressed={favourited}
      title={favourited ? "Unfavourite" : "Favourite"}
      type="button"
    >
      <Icon
        className="size-5"
        strokeWidth={filled ? 0 : 2}
        fill={filled ? "currentColor" : "none"}
      />
    </button>
  );
}

function CopyLinkButton({ href }: { href: string }) {
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void copyPathToClipboard(href);
      }}
      className="inline-flex size-9 items-center justify-center rounded-sm bg-muted text-foreground hover:bg-muted/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
      aria-label="Copy link"
      title="Copy link"
      type="button"
    >
      <Link2 className="size-5 text-foreground" strokeWidth={2} />
    </button>
  );
}

/**
 * The header actions. The primary action is the only thing that differs
 * between kinds: a book can be favourited, an author followed. Sharing the
 * entity is the same gesture either way, and copies the card's own link.
 */
export function ResultCardActions({ model }: { model: ResultCardModel }) {
  return (
    <div
      className="relative z-10 flex items-center gap-2 shrink-0 self-start"
      data-slot="card-action"
    >
      {model.kind === "author" ? (
        <FollowButton name={model.title} />
      ) : (
        <FavouriteButton name={model.title} />
      )}
      <CopyLinkButton href={model.href} />
    </div>
  );
}

export function CardOverlayLink({
  href,
  title,
}: {
  href: string;
  title: string;
}) {
  return (
    <Link
      href={href}
      aria-label={`View ${title}`}
      className="absolute inset-0 z-0 focus-visible:outline-none peer"
    />
  );
}

export function DownloadMenu({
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
          "relative z-10 items-center gap-1.5 bg-primary text-primary-foreground text-xs font-medium rounded-sm hover:bg-primary/90 transition-colors h-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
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
