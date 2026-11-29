import type { ReactNode } from "react";
import {
  Avatar as RootAvatar,
  AvatarImage,
  AvatarFallback,
} from "../ui/avatar";
import { Ghost } from "lucide-react";
import Link from "next/link";
import OnlineBadge from "./online-badge";
import { getAgentImageUrl } from "@/lib/agents";
import { cn } from "@/lib/utils";
import type { Agent, User } from "@/types";

type AvatarProps = {
  size?: "default" | "sm" | "lg" | "xl";
  link?: boolean;
  online?: boolean;
  name?: boolean;
  className?: string;
} & (
  | { user: Partial<User> | null; agent?: never }
  | { agent: Partial<Agent> | null; user?: never }
);

function initialsFrom(source: string): string {
  const words = source.trim().match(/\S+/g) ?? [];
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

function getIdentity(
  user: Partial<User> | null | undefined,
  agent: Partial<Agent> | null | undefined,
) {
  if (agent) {
    const id = agent.id;
    const label = agent.name;
    return {
      displayName: label,
      accessibleName: label,
      initialsSource: label || "",
      imageSrc:
        id != null ? getAgentImageUrl({ id, image: agent.image }) : undefined,
      href: id != null ? `/agents/${id}` : undefined,
      onlineId: undefined,
    };
  }

  const accessibleName = user?.fullName?.trim() || user?.name || undefined;
  return {
    displayName: user?.name,
    accessibleName,
    initialsSource: accessibleName || user?.email || "",
    imageSrc: user?.image || undefined,
    href: user?.id ? `/users/${user.id}` : undefined,
    onlineId: user?.id,
  };
}

function AvatarPortrait({
  identity,
  size,
  online,
  className,
}: {
  identity: ReturnType<typeof getIdentity>;
  size: AvatarProps["size"];
  online: boolean;
  className?: string;
}) {
  const { accessibleName, imageSrc, initialsSource, onlineId } = identity;
  return (
    <RootAvatar
      size={size}
      className={cn("rounded-sm after:rounded-sm", className)}
    >
      <AvatarImage
        src={imageSrc}
        alt={accessibleName ?? undefined}
        className="rounded-sm"
      />
      <AvatarFallback className="rounded-sm">
        <span aria-hidden="true">
          {initialsFrom(initialsSource) || <Ghost />}
        </span>
        {accessibleName && <span className="sr-only">{accessibleName}</span>}
      </AvatarFallback>
      {online && <OnlineBadge id={onlineId} />}
    </RootAvatar>
  );
}

function AvatarWithName({
  name,
  children,
}: {
  name?: string | null;
  children: ReactNode;
}) {
  if (!name) return children;
  return (
    <div className="flex items-center gap-2 font-bold">
      {children}
      <span>{name}</span>
    </div>
  );
}

function LinkedAvatar({
  href,
  children,
}: {
  href?: string;
  children: ReactNode;
}) {
  if (!href) return children;
  return <Link href={href}>{children}</Link>;
}

export default function Avatar({
  user,
  agent,
  size = "default",
  link = false,
  online = false,
  name = false,
  className,
}: AvatarProps) {
  const identity = getIdentity(user, agent);
  return (
    <LinkedAvatar href={link ? identity.href : undefined}>
      <AvatarWithName name={name ? identity.displayName : undefined}>
        <AvatarPortrait
          identity={identity}
          size={size}
          online={online}
          className={className}
        />
      </AvatarWithName>
    </LinkedAvatar>
  );
}
