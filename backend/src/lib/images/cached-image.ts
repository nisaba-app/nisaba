// Images are downloaded on first request, normalized to JPEG, and cached on
// the shared public volume. Callers supply the URL and the cache destination;
// the cache file path also identifies concurrent downloads.

import { randomUUID } from "node:crypto";
import { constants } from "node:fs";
import { access, mkdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { isAllowedImageSourceUrl } from "./image-source";

const FETCH_TIMEOUT_MS = 8_000;
const MAX_SOURCE_BYTES = 5 * 1024 * 1024;

const downloads = new Map<string, Promise<void>>();

export interface CachedImageRequest {
  sourceUrl?: string | null;
  cacheFilePath: string;
  label: string;
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath, constants.R_OK);
    return true;
  } catch {
    return false;
  }
}

async function cacheImage(
  sourceUrl: string,
  targetPath: string,
): Promise<void> {
  if (!isAllowedImageSourceUrl(sourceUrl)) {
    throw new Error("image source URL is not allowed");
  }

  const response = await fetch(sourceUrl, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: { Accept: "image/avif,image/webp,image/png,image/jpeg,image/*" },
  });

  if (!response.ok) {
    throw new Error(`image download failed with status ${response.status}`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("image/")) {
    throw new Error(
      `image download returned '${contentType || "no content type"}'`,
    );
  }

  // Check the header first, then the real size in case the header is missing.
  const declaredLength = Number(response.headers.get("content-length"));
  if (declaredLength > MAX_SOURCE_BYTES) {
    throw new Error("image download exceeds the size limit");
  }

  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.byteLength > MAX_SOURCE_BYTES) {
    throw new Error("image download exceeds the size limit");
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

/** Return the cached image path, or null if there is no usable source. */
export async function ensureCachedImage({
  sourceUrl,
  cacheFilePath,
  label,
}: CachedImageRequest): Promise<string | null> {
  if (await fileExists(cacheFilePath)) return cacheFilePath;

  const url = sourceUrl?.trim();
  if (!url) return null;

  let download = downloads.get(cacheFilePath);
  if (!download) {
    download = cacheImage(url, cacheFilePath).finally(() => {
      downloads.delete(cacheFilePath);
    });
    downloads.set(cacheFilePath, download);
  }

  try {
    await download;
    return cacheFilePath;
  } catch (error) {
    console.warn(`[images] could not cache ${label}:`, error);
    return null;
  }
}
