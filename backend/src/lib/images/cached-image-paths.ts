import { readdir, rm } from "node:fs/promises";
import path from "node:path";
import {
  buildCachedImageApiPath,
  buildCachedImageStaticPath,
  CACHED_IMAGE_KINDS,
  type CachedImageKind,
} from "@ft/shared/config";
import { getImageSourceVersion } from "./image-source";

const PUBLIC_ROOT = "/srv/public";

export { buildCachedImageApiPath, buildCachedImageStaticPath };

/** Paths for the cached JPEG of a specific source URL. */
export function buildCachedImagePaths(
  kind: CachedImageKind,
  id: number,
  sourceUrl?: string | null,
): { staticPath: string; cacheFilePath: string } {
  const version = sourceUrl?.trim()
    ? getImageSourceVersion(sourceUrl)
    : undefined;
  const staticPath = buildCachedImageStaticPath(kind, id, version);
  return { staticPath, cacheFilePath: path.join(PUBLIC_ROOT, staticPath) };
}

/** Remove every cached version of an entity's image, including legacy files. */
export async function removeCachedImage(
  kind: CachedImageKind,
  id: number,
): Promise<void> {
  const directory = path.join(
    PUBLIC_ROOT,
    CACHED_IMAGE_KINDS[kind].staticPrefix,
  );
  let files: string[];
  try {
    files = await readdir(directory);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }

  const versionPrefix = `${id}-`;
  const cachedFiles = files.filter(
    (name) =>
      name.endsWith(".jpg") &&
      (name.startsWith(versionPrefix) || name === `${id}.jpg`),
  );
  await Promise.all(
    cachedFiles.map((name) => rm(path.join(directory, name), { force: true })),
  );
}
