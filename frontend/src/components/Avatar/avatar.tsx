import { User } from "@ft/shared";
import {
  Avatar as RootAvatar,
  AvatarImage,
  AvatarFallback,
} from "../ui/avatar";
import { Ghost } from "lucide-react";
import Link from "next/link";
import OnlineBadge from "./online-badge";
import { cn } from "@/lib/utils";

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

// relative z-10 rounded-xs font-bold text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1

function AvatarWithName({
  name,
  disabled,
  bold,
  children,
}: {
  name?: string | null;
  disabled: boolean;
  bold: boolean;
  children: React.ReactNode;
}) {
  if (!name || disabled) return children;
  return (
    <div className={cn("flex gap-2 items-center", bold && "font-bold")}>
      {children}
      <span>{name || "Unknown user"}</span>
    </div>
  );
}

export default function Avatar({
  user,
  size = "default",
  square = true,
  link = false,
  online = false,
  name = false,
  bold = false,
  className,
}: {
  user: Partial<User> | null;
  size?: "default" | "sm" | "lg";
  square?: boolean;
  link?: boolean;
  online?: boolean;
  name?: boolean;
  bold?: boolean;
  className?: string;
}) {
  const displayName = user?.fullName?.trim() || user?.name;

  return (
    <LinkedAvatar id={user?.id} disabled={!link}>
      <AvatarWithName name={user?.name} disabled={!name} bold={bold}>
        <RootAvatar
          size={size}
          className={cn(square && "rounded-xs after:rounded-xs", className)}
        >
          <AvatarImage
            src={user?.image || undefined}
            className={square ? "rounded-xs" : ""}
          />
          <AvatarFallback className={square ? "rounded-xs" : ""}>
            <span aria-hidden="true">{initialsFrom(user) ?? <Ghost />}</span>
            <span className="sr-only">{displayName}</span>
          </AvatarFallback>
          {online && <OnlineBadge id={user?.id} />}
        </RootAvatar>
      </AvatarWithName>
    </LinkedAvatar>
  );
}
