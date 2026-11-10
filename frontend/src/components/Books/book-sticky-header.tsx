"use client";

import * as React from "react";
import { Book } from "@/types";
import { BookDetail } from "./book-detail";
import { FavouriteButton } from "../Favourites/favourite-button";
import { DownloadButton } from "../Results/result-card-shared";
import { cn } from "@/lib/utils";

interface BookStickyHeaderProps {
  book: Book;
  favourited: boolean;
  onFavouritedChange: (value: boolean) => void;
  className?: string;
}

export function BookStickyHeader({
  book,
  favourited,
  onFavouritedChange,
  className,
}: BookStickyHeaderProps) {
  const title = book.title;
  const author = book.contributors?.[0]?.author ?? "";
  const cover =
    book.mdCoverImageUrl ??
    book.smCoverImageUrl ??
    book.lgCoverImageUrl ??
    null;

  const [top, setTop] = React.useState<number | string>("var(--header-height)");
  React.useEffect(() => {
    function update() {
      const navs = Array.from(document.querySelectorAll("nav"));
      const nav = navs.find(
        (n) =>
          n.getAttribute("data-variant") !== null &&
          n.getBoundingClientRect().width > 0 &&
          n.getBoundingClientRect().height > 0,
      );
      if (nav) setTop(nav.getBoundingClientRect().bottom);
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const initial = title.trim().charAt(0).toUpperCase() || "?";

  return (
    <div
      className={cn("fixed inset-x-0 z-30 px-6 phone:px-2", className)}
      style={{ top }}
    >
      <div className="mx-auto max-w-6xl">
        <div
          onClick={() => {
            if (typeof window !== "undefined") {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="flex w-full cursor-pointer items-center gap-3 rounded-b-md border-b bg-card px-3 py-2 text-card-foreground shadow-sm tablet:gap-4 tablet:px-4 tablet:py-2.5 desktop:gap-4 desktop:px-5 desktop:py-3"
          data-slot="book-sticky-header"
        >
          {cover ? (
            <img
              src={cover}
              alt={title}
              className="h-12 w-8 shrink-0 rounded-sm object-cover tablet:h-15 tablet:w-10 desktop:h-18 desktop:w-12"
              loading="lazy"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-12 w-8 shrink-0 items-center justify-center rounded-sm bg-muted font-eb-garamond text-lg text-muted-foreground tablet:h-15 tablet:w-10 tablet:text-xl desktop:h-18 desktop:w-12 desktop:text-2xl"
              data-slot="card-media-placeholder"
            >
              {initial}
            </span>
          )}

          <div className="flex min-w-0 flex-1 flex-col">
            <h2 className="truncate text-sm font-medium text-foreground tablet:text-base desktop:text-lg">
              {title}
            </h2>
            {author ? (
              <p className="truncate text-xs text-muted-foreground tablet:text-sm desktop:text-base">
                {author}
              </p>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-2 tablet:gap-3">
            <FavouriteButton
              bookId={book.id}
              name={title}
              favourited={favourited}
              onFavouritedChange={onFavouritedChange}
              className="tablet:size-10 desktop:size-11"
            />
            <DownloadButton
              title={title}
              formats={book.formats ?? []}
              compact
              className="size-9 tablet:size-10 desktop:size-11"
            />
          </div>
        </div>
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
  const [visible, setVisible] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [shown, setShown] = React.useState(false);

  React.useEffect(() => {
    const el = detailRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        const scrolledPast =
          !entry.isIntersecting && entry.boundingClientRect.top < 0;
        setVisible(scrolledPast);
      },
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (visible) {
      setMounted(true);
      const frame = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(frame);
    }
    setShown(false);
    const timeout = window.setTimeout(() => setMounted(false), 300);
    return () => window.clearTimeout(timeout);
  }, [visible]);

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
