"use client";

import { Card } from "@/components/ui/card";
import { ExpandableText } from "@/components/ui/expandable-text";
import { Book } from "@/types";
import { Button } from "../ui/button";
import Link from "next/link";
import { ArrowDownToLine } from "lucide-react";
import { buildFacetHref, type UrlFacetParam } from "@/lib/search/url-params";
import { formatDateUTC } from "@/lib/utils";
import { CollaboratorsDropdown } from "./collaborators-dropdown";
import { FavouriteButton } from "../Favourites/favourite-button";
import { getEpubFormat } from "../Results/result-card-shared";
import { getBookCoverUrl } from "@/lib/search/book-adapter";
import { useImageWithFallback } from "@/lib/hooks/use-image-with-fallback";
import UserRatings from "../Ratings/user-ratings";
import BookRatings from "../Ratings/book-ratings";

export function BookDetail({
  book,
  initialFavourited = false,
  favourited,
  onFavouritedChange,
}: {
  book: Book;
  initialFavourited?: boolean;
  favourited?: boolean;
  onFavouritedChange?: (value: boolean) => void;
}) {
  const epub = getEpubFormat(book.formats ?? []);
  const { src: coverUrl, onError: onCoverError } = useImageWithFallback(
    getBookCoverUrl(book),
  );

  return (
    <Card className="flex flex-col p-0 gap-0 overflow-hidden sm:flex-row rounded-sm">
      {/*Cover*/}
      <div className="flex flex-col items-center self-center w-full p-4 gap-4 min-w-40 max-w-56 sm:items-stretch sm:self-auto">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={book.title}
            className="block aspect-[2/3] h-auto w-full rounded-sm overflow-hidden object-cover"
            onError={onCoverError}
          />
        ) : (
          <div
            className="flex aspect-[2/3] w-full items-center justify-center rounded-sm bg-linear-to-br from-muted to-muted-foreground/20"
            data-slot="card-media-placeholder"
            data-testid="book-cover-fallback"
          >
            <span className="px-2 text-center font-sans text-xs font-medium text-muted-foreground">
              Not available
            </span>
          </div>
        )}
        <div className="flex flex-col gap-2">
          {epub ? (
            <Button
              size="xl"
              nativeButton={false}
              render={
                <a href={epub.fileUrl} download aria-label="Download EPUB" />
              }
              className="w-full gap-2"
            >
              <ArrowDownToLine data-icon="inline-start" />
              Download{" "}
              <span className="text-primary-solid-foreground">.epub</span>
            </Button>
          ) : (
            <Button
              size="xl"
              variant="default"
              className="w-full gap-2"
              disabled
              title="EPUB not available"
            >
              <ArrowDownToLine data-icon="inline-start" />
              Download{" "}
              <span className="text-primary-solid-foreground">.epub</span>
            </Button>
          )}
          <FavouriteButton
            bookId={book.id}
            name={book.title}
            initialFavourited={initialFavourited}
            favourited={favourited}
            onFavouritedChange={onFavouritedChange}
            labeled
          />
        </div>
        <UserRatings bookId={book.id} />
      </div>
      {/*Details*/}
      <div className="flex flex-1 flex-col min-w-0 border-t sm:border-t-0 sm:border-l">
        <div className="flex p-4 gap-2 flex-col ">
          <p className=" font-sans text-foreground/80 text-xs pt-1 pb-3">
            Last edited: {formatDateUTC(book.createdAt)}
          </p>
          <BookRatings
            ratingCount={book.ratingCount}
            ratingTotal={book.ratingTotal}
          />
          <h1 className="w-full min-w-0 line-clamp-2 ps-[0.1em] font-eb-garamond font-medium leading-14 text-5xl tracking-normal wrap-break-words">
            {book.title}
          </h1>
          <div className="h-0"></div>
          <CollaboratorsDropdown contributors={book.contributors} />
        </div>
        <ExpandableText className="px-4 py-5 border-b">
          <p className="w-full min-w-0 text-balance first-letter:float-left first-letter:font-eb-garamond first-letter:mr-1 first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.75]">
            {book.description}
          </p>
        </ExpandableText>
        <div className="flex flex-col px-4 py-5">
          <div className="flex gap-1.5 flex-wrap ">
            {[
              ...(book.domain
                ? [{ label: book.domain, facet: "domain" as UrlFacetParam }]
                : []),
              ...(book.genre
                ?.filter(Boolean)
                .map((label) => ({ label, facet: "genre" as UrlFacetParam })) ??
                []),
              ...(book.topics
                ?.filter(Boolean)
                .map((label) => ({ label, facet: "topic" as UrlFacetParam })) ??
                []),
            ].map((tag) => (
              <Link
                key={`${tag.facet}:${tag.label}`}
                href={buildFacetHref(tag.facet, tag.label)}
                aria-label={`Search ${tag.facet} ${tag.label}`}
                className="relative z-10 inline-flex items-center text-xs font-medium text-foreground px-2 py-0.5 rounded-full h-6 border border-border leading-none bg-background hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
              >
                {tag.label}
              </Link>
            ))}
          </div>
        </div>
        {/* Document Metadata — adapted from Figma node 97:468 */}
        <div className="mt-auto flex flex-row border-t">
          <div className="flex-1 bg-muted/30 p-4 flex flex-col gap-2 items-start">
            <p className="text-sm text-muted-foreground font-sans">
              Issued Date
            </p>
            <p className="text-base font-semibold text-foreground tracking-tight">
              {book.issuedDate
                ? formatDateUTC(book.issuedDate)
                : formatDateUTC(book.createdAt)}
            </p>
          </div>
          <div className="flex-1 bg-muted/30 border-l border-solid border-border/60 p-4 flex flex-col gap-2 items-start">
            <p className="text-sm text-muted-foreground font-sans">Language</p>
            <Link
              href={`/search?category=Books&langCode=${encodeURIComponent(book.langCode || "")}`}
              className="inline-flex min-h-6 min-w-6 items-center text-base font-semibold text-foreground tracking-tight underline underline-offset-4 decoration-dotted decoration-foreground/30 hover:text-foreground/80 transition-colors"
            >
              {book.langCode ? book.langCode.toUpperCase() : "—"}
            </Link>
          </div>
          <div className="flex-1 bg-muted/30 border-l border-solid border-border/60 p-4 flex flex-col gap-2 items-start">
            <p className="text-sm text-muted-foreground font-sans">
              Favourited by
            </p>
            <Link
              href={`/search?category=Users&favouritedBookId=${book.id}`}
              className="inline-flex min-h-6 min-w-6 items-center text-base font-semibold text-foreground tracking-tight underline underline-offset-4 decoration-dotted decoration-foreground/30 hover:text-foreground/80 transition-colors"
            >
              {book.favouritesCount !== undefined
                ? `${book.favouritesCount} users`
                : "— users"}
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}
