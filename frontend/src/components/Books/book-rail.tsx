"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Book } from "@/lib/books";
import { cn } from "@/lib/utils";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  useCarousel,
} from "@/components/ui/carousel";
import { BookRailItem, type BookRailItemProps } from "./book-rail-item";

export interface BooksRailProps {
  books: Book[];
  title?: string;
  description?: string;
  viewMoreHref?: string;
  className?: string;
  itemProps?: Omit<BookRailItemProps, "book">;
}

function RailControls() {
  const { scrollPrev, scrollNext, canScrollPrev, canScrollNext } =
    useCarousel();
  if (!canScrollPrev && !canScrollNext) return null;

  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Previous books"
        onClick={scrollPrev}
        disabled={!canScrollPrev}
        className="rounded-sm"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Next books"
        onClick={scrollNext}
        disabled={!canScrollNext}
        className="rounded-sm"
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
}

function ProgressBar() {
  const { canScrollPrev, canScrollNext, scrollProgress } = useCarousel();
  if (!canScrollPrev && !canScrollNext) return null;

  return (
    <div className="border-t px-4 py-3">
      <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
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
  description,
  viewMoreHref,
  className,
  itemProps,
}: BooksRailProps) {
  if (books.length === 0) return null;

  const chunkSize = 1;
  const chunks: Book[][] = [];
  for (let i = 0; i < books.length; i += chunkSize) {
    chunks.push(books.slice(i, i + chunkSize));
  }

  return (
    <Carousel
      aria-label={title}
      opts={{ align: "start", loop: false, slidesToScroll: 1, dragFree: true }}
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-sm border bg-card",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-3 border-b px-4 py-4">
        <div className="min-w-0">
          <h2 className="font-eb-garamond text-2xl font-medium tracking-normal text-foreground">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <RailControls />
          {viewMoreHref ? (
            <Button
              variant="ghost"
              nativeButton={false}
              render={<Link href={viewMoreHref} />}
              className="h-9 rounded-sm bg-muted px-4 text-foreground hover:bg-muted/80"
            >
              View all
            </Button>
          ) : null}
        </div>
      </header>

      <CarouselContent className="px-4 py-4">
        {chunks.map((chunk, idx) => (
          <CarouselItem key={idx} className="basis-auto">
            <div className="flex w-max items-center gap-2">
              {chunk.map((book, index) => (
                <BookRailItem
                  key={book.id ?? index}
                  book={book}
                  {...itemProps}
                />
              ))}
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>

      <ProgressBar />
    </Carousel>
  );
}
