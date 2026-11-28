import { getCachedImageUrl } from "@ft/shared/config";
import type { Book as DisplayBook } from "@/lib/books";
import type { Book } from "@/types";

export interface ApiBookCoverSource {
  id: number;
  localCoverPath?: string | null;
  externalCoverUrl?: string | null;
}

/**
 * Pick the display cover URL for an API book.
 * A stored local path wins; an external URL routes through the cached cover
 * endpoint. Returns undefined when the book has no cover.
 */
export function getBookCoverUrl(
  source: ApiBookCoverSource | null | undefined,
): string | undefined {
  if (!source) return undefined;
  return getCachedImageUrl({
    kind: "bookCover",
    id: source.id,
    sourceUrl: source.externalCoverUrl,
    localPath: source.localCoverPath,
  });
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
