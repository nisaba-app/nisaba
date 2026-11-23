// -----------------------------------------------------------------------------
// Book cover paths
//
// The public API path is stored in `books.local_cover_path` so clients only ever
// request a same-origin URL. The filesystem path points into the shared
// `public` volume, which NGINX also exposes under `/images`.
// -----------------------------------------------------------------------------

import path from "node:path";

export const BOOK_COVER_URL_PREFIX = "/api/books";
export const COVER_STATIC_URL_PREFIX = "/images/covers/books";
const COVER_CACHE_DIR = "/srv/public/images/covers/books";

// Same-origin URL used by every cover image
export function buildBookCoverPath(bookId: number): string {
  return `${BOOK_COVER_URL_PREFIX}/${bookId}/cover`;
}

// Static URL nginx serves once cached
export function buildCoverStaticPath(bookId: number): string {
  return `${COVER_STATIC_URL_PREFIX}/${bookId}.jpg`;
}

// Full filesystem path to a cached cover file
export function getCoverCacheFilePath(bookId: number): string {
  return path.join(COVER_CACHE_DIR, `${bookId}.jpg`);
}
