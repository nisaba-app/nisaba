// Book covers are downloaded on the first request, normalized to JPEG, and
// cached on the shared public volume. Only the database supplies the URL.

import { randomUUID } from "node:crypto";
import { constants } from "node:fs";
import { access, mkdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getCoverCacheFilePath } from "./cover-path";

const FETCH_TIMEOUT_MS = 8_000;
const MAX_SOURCE_BYTES = 5 * 1024 * 1024;

// Share one download between simultaneous requests for the same book.
const downloads = new Map<number, Promise<void>>();

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath, constants.R_OK);
    return true;
  } catch {
    return false;
  }
}

async function cacheCover(
  sourceUrl: string,
  targetPath: string,
): Promise<void> {
  const response = await fetch(sourceUrl, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: { Accept: "image/avif,image/webp,image/png,image/jpeg,image/*" },
  });

  if (!response.ok) {
    throw new Error(`cover download failed with status ${response.status}`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("image/")) {
    throw new Error(
      `cover download returned '${contentType || "no content type"}'`,
    );
  }

  // Check the header first, then the real size in case the header is missing.
  const declaredLength = Number(response.headers.get("content-length"));
  if (declaredLength > MAX_SOURCE_BYTES) {
    throw new Error("cover download exceeds the size limit");
  }

  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.byteLength > MAX_SOURCE_BYTES) {
    throw new Error("cover download exceeds the size limit");
  }

  // Always store a JPEG so the file extension matches what NGINX serves.
  const jpeg = await sharp(bytes).rotate().jpeg({ quality: 85 }).toBuffer();

  await mkdir(path.dirname(targetPath), { recursive: true });
  const tempPath = `${targetPath}.${randomUUID()}.tmp`;
  try {
    await writeFile(tempPath, jpeg);
    await rename(tempPath, targetPath);
  } catch (error) {
    await rm(tempPath, { force: true });
    throw error;
  }
}

export interface CoverSource {
  id: number;
  externalCoverUrl?: string | null;
}

/** Return the cached cover path, or null if the book has no usable cover. */
export async function ensureCachedCover({
  id,
  externalCoverUrl,
}: CoverSource): Promise<string | null> {
  const targetPath = getCoverCacheFilePath(id);
  if (await fileExists(targetPath)) return targetPath;

  const sourceUrl = externalCoverUrl?.trim();
  if (!sourceUrl) return null;

  let download = downloads.get(id);
  if (!download) {
    download = cacheCover(sourceUrl, targetPath).finally(() => {
      downloads.delete(id);
    });
    downloads.set(id, download);
  }

  try {
    await download;
    return targetPath;
  } catch (error) {
    console.warn(`[covers] could not cache cover for book ${id}:`, error);
    return null;
  }
}
