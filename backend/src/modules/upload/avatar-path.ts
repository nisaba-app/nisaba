import path from "node:path";

// Same-origin path served by NGINX; no host or port stored in the DB.
export const AVATAR_URL_PATH = "images";

export function buildAvatarPath(userId: string, fileName: string) {
  return `/${path.posix.join(AVATAR_URL_PATH, userId, fileName)}`;
}

// Accepts stored paths and absolute URLs from OAuth/external images.
export function getAvatarFileName(image: string) {
  return path.posix.basename(new URL(image, "http://localhost").pathname);
}
