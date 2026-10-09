import type { Book as DisplayBook } from "@/lib/books";
import type { Agent, Book } from "@/types";

export interface ApiBookCoverSource {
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

/**
 * Map a transport-level API agent onto the display-level Book.
 * Title = agent name; author falls back to the first alias so
 * `BookItem`/`CommandItem` gets a real filterable `value`.
 * Agents carry no cover, so cover is "" (placeholder, never undefined).
 */
export function mapApiAgentToBook(agent: Agent): DisplayBook {
  return {
    id: agent.id,
    kind: "agent",
    title: agent.name,
    author: agent.aliases?.[0] ?? "",
    cover: "",
  };
}
