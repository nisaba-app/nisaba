//import type { Book as DisplayBook } from "@/lib/books";

import { Book } from "@ft/shared";

interface DisplayBook {
  title: string;
  author: string;
  cover: string;
  /** Stable transport id when mapped from ApiBook/Agent; absent for hand-built fixtures. */
  id?: string | number;
  /** Origin of the display row; used only for key/value disambiguation. */
  kind?: "book" | "agent";
}

interface ApiBookCoverSource {
  smCoverImageUrl?: string | null;
  mdCoverImageUrl?: string | null;
  lgCoverImageUrl?: string | null;
}

/**
 * Pick the display cover URL for an API book.
 * Priority is sm -> md -> lg (O(1) nullish chain, no deps).
 * Returns undefined when every source URL is missing.
 */
export function getBookCoverUrl(
  source: ApiBookCoverSource | null | undefined,
): string | undefined {
  return (
    source?.smCoverImageUrl ??
    source?.mdCoverImageUrl ??
    source?.lgCoverImageUrl ??
    undefined
  );
}

/**
 * Map a transport-level API book onto the display-level Book.
 * Cover only: author falls back to the first contributor.
 * A missing cover becomes "" so the view renders a placeholder,
 * never `<img src=undefined>`.
 */
export function mapApiBookToBook(apiBook: Book): DisplayBook {
  return {
    id: apiBook.id,
    kind: "book",
    title: apiBook.title,
    author: apiBook.contributors?.[0]?.author ?? "",
    cover: getBookCoverUrl(apiBook) ?? "",
  };
}
