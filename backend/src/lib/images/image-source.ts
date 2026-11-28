// Validation and versioning for externally sourced cover/portrait images.
// A source URL is both validated before it reaches the database and checked
// again before fetching, so seeded rows cannot trigger a private-network fetch.

import { createHash } from "node:crypto";
import { isIP } from "node:net";
import z from "zod";

const MAX_SOURCE_URL_LENGTH = 2048;
const PRIVATE_IPV4 =
  /^(?:0\.|10\.|127\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|192\.168\.)/;
const PRIVATE_IPV6 = /^(?:::1$|::$|f[cd][0-9a-f]{2}:|fe[89ab][0-9a-f]:)/i;

/** Only public http(s) sources may be downloaded into the image cache. */
export function isAllowedImageSourceUrl(value: string): boolean {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;

  // URL.hostname keeps IPv6 brackets, and DNS names can also be local.
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return false;
  }

  const ipVersion = isIP(host);
  if (ipVersion === 4) return !PRIVATE_IPV4.test(host);
  if (ipVersion === 6) {
    if (host.startsWith("::ffff:")) {
      const groups = host
        .slice(7)
        .split(":")
        .map((part) => parseInt(part, 16));
      if (
        groups.length === 2 &&
        groups.every(
          (group) => Number.isInteger(group) && group >= 0 && group <= 0xffff,
        )
      ) {
        const ipv4 = groups.flatMap((group) => [group >> 8, group & 0xff]);
        return !PRIVATE_IPV4.test(ipv4.join("."));
      }
    }
    return !PRIVATE_IPV6.test(host);
  }
  return true;
}

export const ImageSourceUrlSchema = z
  .string()
  .max(MAX_SOURCE_URL_LENGTH)
  .refine(isAllowedImageSourceUrl, "must be a public http(s) URL");

/** Short, stable token identifying the source behind a cached image. */
export function getImageSourceVersion(sourceUrl: string): string {
  return createHash("sha256")
    .update(sourceUrl.trim())
    .digest("hex")
    .slice(0, 12);
}
