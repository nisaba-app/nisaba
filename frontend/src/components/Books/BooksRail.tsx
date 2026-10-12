"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Book } from "@/lib/books";
import { SEARCH_CATEGORIES } from "@/lib/search/request-params";
import { cn } from "@/lib/utils";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  useCarousel,
} from "@/components/ui/carousel";

export interface BooksRailProps {
  books: Book[];
  title?: string;
  viewMoreHref?: string;
  className?: string;
}

function initialOf(title: string): string {
  return title.trim().charAt(0).toUpperCase() || "?";
}

function RailBook({ book }: { book: Book }) {
  const cover = book.cover;
  const card = cover ? (
    <img
      src={cover}
      alt={book.title}
      className="h-[213px] w-[141px] shrink-0 rounded-sm object-cover shadow-md transition-all duration-300 ease-out hover:scale-[1.03] hover:-translate-y-1 hover:rotate-[-1deg] hover:shadow-xl"
    />
  ) : (
    <span
      aria-hidden="true"
      className="font-eb-garamond flex h-[213px] w-[141px] shrink-0 items-center justify-center rounded-sm bg-muted text-2xl text-muted-foreground shadow-md transition-all duration-300 ease-out hover:scale-[1.03] hover:-translate-y-1 hover:rotate-[-1deg] hover:shadow-xl"
      data-testid="book-cover-fallback"
    >
      {initialOf(book.title)}
    </span>
  );

  if (book.id === undefined) return card;

  return (
    <Link
      href={`${SEARCH_CATEGORIES.Books.routePrefix}/${book.id}`}
      className="shrink-0"
    >
      {card}
    </Link>
  );
}

function ProgressBar() {
  const { scrollProgress } = useCarousel();
  return (
    <div className="w-full px-4 pt-1 pb-1">
      <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-foreground transition-transform duration-150 ease-out"
          style={{
            transform: `scaleX(${scrollProgress})`,
            transformOrigin: "left",
          }}
        />
      </div>
    </div>
  );
}

export function BooksRail({
  books,
  title = "Most Popular Books",
  viewMoreHref,
  className,
}: BooksRailProps) {
  if (books.length === 0) return null;

  const chunkSize = 1;
  const chunks: Book[][] = [];
  for (let i = 0; i < books.length; i += chunkSize) {
    chunks.push(books.slice(i, i + chunkSize));
  }

  return (
    <Carousel
      opts={{ align: "start", loop: false, slidesToScroll: 1, dragFree: true }}
      className={cn(
        "flex w-full flex-col gap-1 bg-card p-2 rounded-sm overflow-hidden",
        className,
      )}
    >
      <header className="flex w-full items-center justify-between px-4 py-2">
        <h2 className="font-eb-garamond text-2xl font-medium tracking-normal text-foreground">
          {title}
        </h2>

        {viewMoreHref ? (
          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link href={viewMoreHref} />}
            className="h-9 rounded-lg bg-muted px-4 text-foreground hover:bg-muted/80"
          >
            View more
          </Button>
        ) : (
          <Button
            variant="ghost"
            className="h-9 rounded-lg bg-muted px-4 text-foreground hover:bg-muted/80"
          >
            View more
          </Button>
        )}
      </header>

      <CarouselContent className="pl-4 py-2">
        {chunks.map((chunk, idx) => (
          <CarouselItem key={idx} className="basis-auto">
            <div className="flex w-max items-center gap-2">
              {chunk.map((book, index) => (
                <RailBook key={book.id ?? index} book={book} />
              ))}
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>

      <ProgressBar />
    </Carousel>
  );
}
