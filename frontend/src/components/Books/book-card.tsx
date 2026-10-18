"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Book } from "@/types";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  BookActions,
  BookAuthor,
  BookBadges,
  BookCardLink,
  BookCover,
  BookDownloadMenu,
  buildBookCardTags,
  getBookCardModel,
} from "./book-card-shared";

export interface BookCardProps {
  book: Book;
  className?: string;
}

export function BookCard({ book, className }: BookCardProps) {
  const model = getBookCardModel(book);
  const authorName = model.author || book.title;
  const tags = buildBookCardTags(book);
  const coverUrl = book.mdCoverImageUrl || book.smCoverImageUrl || "";

  return (
    <article className={cn("w-full", className)}>
      <Card
        className={cn(
          "relative flex flex-row items-start gap-4 overflow-hidden rounded-sm border border-border/50 bg-card p-5 shadow-xs transition-shadow hover:shadow-md",
          "focus-within:ring-1 focus-within:ring-ring",
        )}
      >
        {/* Visual Cover */}
        <div className="shrink-0 w-36 h-56 overflow-hidden rounded-sm relative">
          <BookCover title={book.title} coverUrl={coverUrl} fallback="label" />
        </div>

        {/* Content Column */}
        <div className="flex flex-1 min-w-0 flex-col gap-3 self-stretch">
          {/* Header: Badges & Direct Card Actions */}
          <CardHeader className="flex flex-row items-start justify-between gap-4 p-0">
            <BookBadges
              langCode={book.langCode}
              discussionCount={book.discussionCount}
            />
            <BookActions bookUrl={model.bookUrl} />
          </CardHeader>

          {/* Body: Headings, Author, Description, & Tag Filters */}
          <CardContent className="flex flex-col gap-3 p-0">
            <div className="min-w-0">
              <h2 className="font-eb-garamond font-semibold text-3xl leading-tight tracking-tight text-foreground truncate">
                {book.title}
              </h2>
              <div className="flex items-baseline gap-1 text-sm leading-snug mt-1">
                <span className="text-muted-foreground">by</span>
                <BookAuthor
                  author={authorName}
                  agentId={model.agentId}
                  className="max-w-xs"
                />
              </div>
            </div>

            {book.description && (
              <p className="text-sm text-muted-foreground leading-snug line-clamp-1">
                {book.description}
              </p>
            )}

            {tags.length > 0 && (
              <div className="flex gap-1.5 flex-wrap">
                {tags.map((tag) => (
                  <Link
                    key={`${tag.facet}:${tag.label}`}
                    href={tag.href}
                    aria-label={`Search ${tag.facet} ${tag.label}`}
                    className="relative z-10 inline-flex items-center text-xs font-medium text-foreground px-2 py-0.5 rounded-full h-6 border border-border leading-none bg-background hover:bg-muted"
                  >
                    {tag.label}
                  </Link>
                ))}
              </div>
            )}
          </CardContent>

          {/* Footer: Domain & Download Menu */}
          <CardFooter className="flex items-end justify-between gap-4 p-0 pt-1 mt-auto">
            {book.domain ? (
              <span className="text-xs text-muted-foreground truncate max-w-xs">
                {book.domain}
              </span>
            ) : (
              <span />
            )}

            <BookDownloadMenu title={book.title} formats={model.formats} />
          </CardFooter>
        </div>

        {/* Underlying clickable card target */}
        <BookCardLink href={model.bookUrl} title={book.title} />
      </Card>
    </article>
  );
}
