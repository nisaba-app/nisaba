// -----------------------------------------------------------------------------
// Cached image URLs
//
// Book covers and agent portraits follow the same flow: an external source URL
// lives in the database, the API caches it on first request, and NGINX serves
// the resulting JPEG from the public volume. Keeping the URL shapes here lets
// both apps build the exact same paths.
// -----------------------------------------------------------------------------

export const CACHED_IMAGE_KINDS = {
  bookCover: {
    apiPrefix: "/api/books",
    staticPrefix: "/images/covers/books",
    action: "cover",
  },
  agentImage: {
    apiPrefix: "/api/agents",
    staticPrefix: "/images/agents",
    action: "image",
  },
} as const;

export type CachedImageKind = keyof typeof CACHED_IMAGE_KINDS;

/** Same-origin API URL that ensures the image is cached, then redirects. */
export function buildCachedImageApiPath(
  kind: CachedImageKind,
  id: number,
): string {
  const { apiPrefix, action } = CACHED_IMAGE_KINDS[kind];
  return `${apiPrefix}/${id}/${action}`;
}

/**
 * Static URL of the cached JPEG served by NGINX. The optional version is part
 * of the filename, so a changed source URL gets its own cache entry.
 */
export function buildCachedImageStaticPath(
  kind: CachedImageKind,
  id: number,
  version?: string,
): string {
  const suffix = version ? `-${version}` : "";
  return `${CACHED_IMAGE_KINDS[kind].staticPrefix}/${id}${suffix}.jpg`;
}

export interface CachedImageSource {
  kind: CachedImageKind;
  id: number;
  /** External URL the cache is populated from. */
  sourceUrl?: string | null;
  /** Same-origin path already stored in the database, if any. */
  localPath?: string | null;
}

/**
 * Pick the URL to display: a stored same-origin path wins, otherwise a source
 * URL implies the API endpoint (which handles caching and redirection).
 * Returns undefined when there is no image, so callers can render a placeholder.
 */
export function getCachedImageUrl(
  source: CachedImageSource | null | undefined,
): string | undefined {
  if (!source) return undefined;

  const localPath = source.localPath?.trim();
  if (localPath) return localPath;

  return source.sourceUrl?.trim()
    ? buildCachedImageApiPath(source.kind, source.id)
    : undefined;
}
