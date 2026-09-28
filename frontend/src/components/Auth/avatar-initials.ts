export type AvatarUser = {
  name: string;
  email: string;
  image?: string | null;
  fullName?: string | null;
};

export function initialsFrom(user: AvatarUser): string {
  const source = user.fullName?.trim() || user.name?.trim() || user.email || "";
  const parts = source.split(/\s+/).filter(Boolean);
  const initials = parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
  return initials || source.charAt(0).toUpperCase() || "?";
}
