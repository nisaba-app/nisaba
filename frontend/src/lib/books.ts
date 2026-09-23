export interface Book {
  title: string;
  author: string;
  cover: string;
  /** Stable transport id when mapped from ApiBook/Agent; absent for hand-built fixtures. */
  id?: string | number;
  /** Origin of the display row; used only for key/value disambiguation. */
  kind?: "book" | "agent";
}

/**
 * Stable React key for a display Book.
 * Prefers the transport `id` (stable across reorders/filter changes);
 * falls back to title-author-cover plus list index so duplicate editions
 * (same title+author) never collide. No randomness in render.
 */
export function getBookKey(book: Book, index: number): string {
  if (book.id !== undefined && book.id !== null && String(book.id) !== "") {
    return `book-${String(book.id)}`;
  }
  return `${book.title}-${book.author}-${book.cover}-${index}`;
}

/**
 * Unique cmdk `value` for a display Book.
 */
export function getBookValue(book: Book, index: number): string {
  const base = `${book.title} — ${book.author}`;
  if (book.id !== undefined && book.id !== null && String(book.id) !== "") {
    return `${base} — ${String(book.id)}`;
  }
  return `${base} — ${index}`;
}

export const domains = ["Science", "History", "Philosophy", "Art"];
export const genres = ["Fiction", "Non-Fiction", "Biography", "Essay"];
export const topics = ["Physics", "Ethics", "Politics", "Culture"];

export interface Author {
  name: string;
  role: string;
  cover?: string;
}

export interface User {
  name: string;
  bio: string;
  cover?: string;
}
