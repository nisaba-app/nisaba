// -----------------------------------------------------------------------------
// Avatar upload constraints shared by the browser dropzone and multer.
// -----------------------------------------------------------------------------

const ONE_MEBIBYTE = 1024 * 1024;

export const MAX_AVATAR_FILE_SIZE = 1 * ONE_MEBIBYTE;

export const AVATAR_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
] as const;

export const AVATAR_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".webp",
] as const;

// react-dropzone's `accept` prop: MIME type -> accepted extensions.
// If the array of extensions is empty, all extensions are accepted for that MIME type.
export const AVATAR_ACCEPT: Record<string, string[]> = Object.fromEntries(
  AVATAR_MIME_TYPES.map((mimeType) => [mimeType, []]),
);

export function isAllowedAvatarFile(fileName: string, mimeType: string) {
  const dotIndex = fileName.lastIndexOf(".");
  const extension =
    dotIndex === -1 ? "" : fileName.slice(dotIndex).toLowerCase();

  return (
    (AVATAR_EXTENSIONS as readonly string[]).includes(extension) &&
    (AVATAR_MIME_TYPES as readonly string[]).includes(mimeType)
  );
}
