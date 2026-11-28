"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Book } from "@/types";
import { Button } from "../ui/button";
import Link from "next/link";
import { ArrowDownToLine, ChevronDown } from "lucide-react";
import { buildFacetHref, type UrlFacetParam } from "@/lib/search/url-params";
import { formatDateUTC } from "@/lib/utils";
import { CollaboratorsDropdown } from "./collaborators-dropdown";
import { FavouriteButton } from "../Favourites/favourite-button";
import { getEpubFormat } from "../Results/result-card-shared";
import { getBookCoverUrl } from "@/lib/search/book-adapter";
import UserRatings from "../Ratings/user-ratings";
import BookRatings from "../Ratings/book-ratings";

function Description({ description }: { description: string | null }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="flex flex-col px-4 py-5 gap-5 border-b">
      <div className="relative">
        <div
          className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${expanded ? "max-h-[2000px]" : "max-h-20"}`}
        >
          <p
            className={`w-full min-w-0 text-balance first-letter:float-left first-letter:font-eb-garamond first-letter:mr-1 first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.75]`}
          >
            {description}
          </p>
        </div>
        <div
          className={`absolute bottom-0 left-0 right-0 h-16 bg-linear-to-t from-card to-transparent pointer-events-none transition-opacity duration-300 ease-in-out ${expanded ? "opacity-0" : "opacity-100"}`}
        />
      </div>

      <Button
        variant="link"
        size="xs"
        className="w-fit self-start p-0 h-auto text-sm gap-1 transition-colors duration-200"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        {expanded ? "Show less" : "Read More"}
        <ChevronDown
          className={`size-3 transition-transform duration-300 ease-in-out ${expanded ? "rotate-180" : ""}`}
        />
      </Button>
    </div>
  );
}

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
  const coverUrl = getBookCoverUrl(book);

  return (
    <Card className="flex flex-col p-0 gap-0 overflow-hidden sm:flex-row rounded-sm">
      {/*Cover*/}
      <div className="flex flex-col items-center self-center w-full p-4 gap-2 min-w-40 max-w-56 sm:items-stretch sm:self-auto">
        {coverUrl && (
          <img
            src={coverUrl}
            alt={book.title}
            className="block h-auto w-full rounded-sm overflow-hidden"
          />
        )}
        {epub ? (
          <Button
            size="xl"
            nativeButton={false}
            render={<a href={epub.fileUrl} download />}
            className="w-full gap-2"
          >
            <ArrowDownToLine data-icon="inline-start" />
            Download <span className="text-background/50">.epub</span>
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
            Download <span className="text-background/50">.epub</span>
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
        <UserRatings bookId={book.id} />
      </div>
      {/*Details*/}
      <div className="flex-1 min-w-0 sm:border-l">
        <div className="flex p-4 gap-2 flex-col ">
          <h6 className=" font-sans text-foreground/80 text-xs pt-1 pb-3">
            Last edited: {formatDateUTC(book.createdAt)}
          </h6>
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
        <Description description={book.description} />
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
        <div className="flex flex-row border-t">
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
              className="text-base font-semibold text-foreground tracking-tight underline underline-offset-4 decoration-dotted decoration-foreground/30 hover:text-foreground/80 transition-colors"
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
              className="text-base font-semibold text-foreground tracking-tight underline underline-offset-4 decoration-dotted decoration-foreground/30 hover:text-foreground/80 transition-colors"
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
