import { User } from "@ft/shared";
import {
  Avatar as RootAvatar,
  AvatarImage,
  AvatarFallback,
} from "../ui/avatar";
import { Ghost } from "lucide-react";
import Link from "next/link";

function initialsFrom(user: Partial<User> | null): string | null {
  if (!user) return null;
  const source = user.fullName?.trim() || user.name?.trim() || user.email || "";
  const parts = source.split(/\s+/).filter(Boolean);
  const initials = parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
  return initials || source.charAt(0).toUpperCase() || null;
}

function LinkedAvatar({
  id,
  disabled,
  children,
}: {
  id?: string | null;
  disabled: boolean;
  children: React.ReactNode;
}) {
  if (!id || disabled) return children;
  return <Link href={`/users/${id}`}>{children}</Link>;
}

export default function Avatar({
  user,
  size = "default",
  square = false,
  link = false,
}: {
  user: Partial<User> | null;
  size?: "default" | "sm" | "lg";
  square?: boolean;
  link?: boolean;
}) {
  const displayName = user?.fullName?.trim() || user?.name;

  return (
    <LinkedAvatar id={user?.id} disabled={!link}>
      <RootAvatar
        size={size}
        className={square ? "rounded-xs after:rounded-xs" : ""}
      >
        <AvatarImage
          src={user?.image || undefined}
          className={square ? "rounded-xs" : ""}
        />
        <AvatarFallback className={square ? "rounded-xs" : ""}>
          <span aria-hidden="true">{initialsFrom(user) ?? <Ghost />}</span>
          <span className="sr-only">{displayName}</span>
        </AvatarFallback>
      </RootAvatar>
    </LinkedAvatar>
  );
}
