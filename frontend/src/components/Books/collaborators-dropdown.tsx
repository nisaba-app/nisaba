"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { BookContributor } from "@/types";

const TOGGLE_CLASS =
  "h-5.5 gap-1 px-2 text-xs focus-visible:ring-2 focus-visible:ring-ring/50";

/** "Carroll, Lewis" -> "CL"; a single word keeps its first letter. */
function initialsOf(author: string): string {
  const parts = author.split(/[\s,]+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

/** "author" -> "Author"; an empty role is dropped rather than badged. */
function roleLabel(role: string): string {
  const trimmed = role.trim();
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function CollaboratorRow({
  contributor,
  trailing,
}: {
  contributor: BookContributor;
  trailing?: React.ReactNode;
}) {
  const name = contributor.author.trim();
  const role = roleLabel(contributor.role);

  return (
    <div className="flex h-14 items-center justify-between gap-2 bg-card p-4">
      <div className="flex min-w-0 items-center gap-2">
        <Avatar size="sm" aria-hidden="true">
          <AvatarFallback>{initialsOf(name)}</AvatarFallback>
        </Avatar>
        {name &&
          (contributor.agentId === undefined ? (
            <span className="min-w-0 truncate text-[15px] font-medium">
              {name}
            </span>
          ) : (
            <Link
              href={`/agents/${contributor.agentId}`}
              className="min-w-0 truncate text-[15px] font-medium hover:underline"
            >
              {name}
            </Link>
          ))}
        {role && (
          <Badge variant="secondary" className="h-5.5 px-2 text-xs">
            {role}
          </Badge>
        )}
      </div>
      {trailing}
    </div>
  );
}

export function CollaboratorsDropdown({
  contributors,
  defaultOpen = false,
}: {
  contributors: BookContributor[];
  defaultOpen?: boolean;
}) {
  const [expanded, setExpanded] = React.useState(defaultOpen);
  const extraId = React.useId();

  if (contributors.length === 0) return null;

  const [first, ...rest] = contributors;
  const hasMore = rest.length > 0;

  const toggle = (
    <Badge
      variant={expanded ? "secondary" : "default"}
      className={TOGGLE_CLASS}
      render={
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={extraId}
          aria-label={
            expanded
              ? "Hide collaborators"
              : `Show ${rest.length} more collaborators`
          }
          onClick={() => setExpanded((open) => !open)}
        />
      }
    >
      {expanded ? (
        <ChevronUp aria-hidden="true" />
      ) : (
        <>
          <span>+{rest.length}</span>
          <ChevronDown aria-hidden="true" />
        </>
      )}
    </Badge>
  );

  return (
    <div className="flex w-full max-w-[330px] flex-col gap-px overflow-hidden rounded-sm border border-border bg-border">
      <CollaboratorRow
        contributor={first}
        trailing={hasMore ? toggle : undefined}
      />
      {hasMore && (
        <ul
          id={extraId}
          role="list"
          className={cn("flex flex-col gap-px", !expanded && "hidden")}
        >
          {expanded &&
            rest.map((contributor, index) => (
              <li key={`${contributor.author}-${index}`} role="listitem">
                <CollaboratorRow contributor={contributor} />
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
