"use client";

import * as React from "react";
import type { Book } from "@/types";
import { BookDetail } from "./book-detail";
import { BookSummaryRow } from "./book-summary-row";
import { toBookSummary } from "./book-summary";
import { FavouriteButton } from "../Favourites/favourite-button";
import { DownloadButton } from "../Results/result-card-shared";
import { cn } from "@/lib/utils";

interface BookStickyHeaderProps {
  book: Book;
  favourited: boolean;
  onFavouritedChange: (value: boolean) => void;
  inert?: boolean;
  ariaHidden?: boolean;
  className?: string;
}

function useVisibleNavBottom(fallback: string) {
  const [top, setTop] = React.useState<string | number>(fallback);

  React.useEffect(() => {
    const navs = Array.from(
      document.querySelectorAll<HTMLElement>("nav[data-variant]"),
    );

    function update() {
      const visible = navs.find((nav) => {
        const rect = nav.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      });
      setTop(visible ? visible.getBoundingClientRect().bottom : fallback);
    }

    update();
    window.addEventListener("resize", update);
    const observers =
      typeof ResizeObserver === "undefined"
        ? []
        : navs.map((nav) => {
            const observer = new ResizeObserver(update);
            observer.observe(nav);
            return observer;
          });

    return () => {
      window.removeEventListener("resize", update);
      observers.forEach((observer) => observer.disconnect());
    };
  }, [fallback]);

  return top;
}

export function BookStickyHeader({
  book,
  favourited,
  onFavouritedChange,
  inert = false,
  ariaHidden = false,
  className,
}: BookStickyHeaderProps) {
  const summary = toBookSummary(book);
  const top = useVisibleNavBottom("var(--header-height)");

  return (
    <div
      className={cn("fixed inset-x-0 z-30 px-6 phone:px-2", className)}
      style={{ top }}
      inert={inert}
      aria-hidden={ariaHidden}
      data-slot="book-sticky-header"
    >
      <div className="mx-auto max-w-6xl">
        <BookSummaryRow
          summary={summary}
          size="header"
          headingLevel="h2"
          className="rounded-b-md border-b bg-card px-3 py-2 text-card-foreground shadow-sm tablet:gap-4 tablet:px-4 tablet:py-2.5 desktop:gap-4 desktop:px-5 desktop:py-3"
          actions={
            <>
              <FavouriteButton
                bookId={book.id}
                name={summary.title}
                favourited={favourited}
                onFavouritedChange={onFavouritedChange}
                className="tablet:size-10 desktop:size-11"
              />
              <DownloadButton
                title={summary.title}
                formats={summary.formats ?? []}
                compact
                className="size-9 tablet:size-10 desktop:size-11"
              />
            </>
          }
        >
          <button
            type="button"
            data-row-overlay
            aria-label="Back to top"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="absolute inset-0 z-0 cursor-pointer rounded-b-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          />
        </BookSummaryRow>
      </div>
    </div>
  );
}

export function BookDetailWithStickyHeader({
  book,
  initialFavourited = false,
}: {
  book: Book;
  initialFavourited?: boolean;
}) {
  const detailRef = React.useRef<HTMLDivElement>(null);
  const [favourited, setFavourited] = React.useState(initialFavourited);
  const [mounted, setMounted] = React.useState(false);
  const [shown, setShown] = React.useState(false);

  React.useEffect(() => {
    const el = detailRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    let wasVisible = false;
    let showFrame: number | undefined;
    let hideTimeout: number | undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        const scrolledPast =
          !entry.isIntersecting && entry.boundingClientRect.top < 0;
        if (scrolledPast === wasVisible) return;
        wasVisible = scrolledPast;

        if (scrolledPast) {
          if (hideTimeout !== undefined) {
            window.clearTimeout(hideTimeout);
            hideTimeout = undefined;
          }
          setMounted(true);
          showFrame = requestAnimationFrame(() => setShown(true));
        } else {
          if (showFrame !== undefined) {
            cancelAnimationFrame(showFrame);
            showFrame = undefined;
          }
          setShown(false);
          hideTimeout = window.setTimeout(() => setMounted(false), 300);
        }
      },
      { threshold: 0 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (showFrame !== undefined) cancelAnimationFrame(showFrame);
      if (hideTimeout !== undefined) window.clearTimeout(hideTimeout);
    };
  }, []);

  return (
    <>
      <div ref={detailRef}>
        <BookDetail
          book={book}
          initialFavourited={initialFavourited}
          favourited={favourited}
          onFavouritedChange={setFavourited}
        />
      </div>
      {mounted ? (
        <BookStickyHeader
          book={book}
          favourited={favourited}
          onFavouritedChange={setFavourited}
          inert={!shown}
          ariaHidden={!shown}
          className={cn(
            "transition-all duration-300 ease-out",
            shown
              ? "translate-y-0 opacity-100"
              : "-translate-y-full opacity-0 pointer-events-none",
          )}
        />
      ) : null}
    </>
  );
}
