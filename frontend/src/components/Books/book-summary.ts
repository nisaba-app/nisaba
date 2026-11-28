import { getBookCoverUrl } from "@/lib/search/book-adapter";
import type { BookFormat } from "@/components/Results/result-card-shared";
import type { Book, FavouriteEntry } from "@/types";

/** Everything a book summary needs, independent of where the book came from. */
export interface BookSummary {
  id: number;
  title: string;
  author?: string;
  coverUrl?: string;
  formats?: BookFormat[];
}

export function toBookSummary(book: Book): BookSummary {
  return {
    id: book.id,
    title: book.title,
    author: book.contributors?.[0]?.author,
    coverUrl: getBookCoverUrl(book),
    formats: book.formats ?? [],
  };
}

export function toFavouriteSummary(entry: FavouriteEntry): BookSummary {
  return {
    id: entry.bookId,
    title: entry.title,
    author: entry.authors?.[0],
    coverUrl: getBookCoverUrl({ ...entry, id: entry.bookId }),
  };
}
