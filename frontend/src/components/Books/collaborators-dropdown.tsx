"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BookContributor } from "@/types";

/** "Carroll, Lewis" -> "CL"; single word keeps its first letter. */
function initialsOf(author: string): string {
  const parts = author.split(/[\s,]+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function roleLabel(role: string): string {
  const trimmed = role.trim();
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function CollaboratorRow({
  contributor,
  trailing,
  className,
}: {
  contributor: BookContributor;
  trailing?: React.ReactNode;
  className?: string;
}) {
  const name = contributor.author.trim();
  const role = contributor.role ? roleLabel(contributor.role) : "";

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 p-4 bg-muted/40 transition-colors hover:bg-muted/40 rounded-sm",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <Avatar
          size="sm"
          className="shrink-0 rounded-full border border-border/60"
        >
          <AvatarFallback className="bg-muted text-xs font-medium text-muted-foreground">
            {initialsOf(name)}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 items-center gap-1.5">
          {name &&
            (contributor.agentId ? (
              <Link
                href={`/agents/${contributor.agentId}`}
                className="truncate text-sm font-medium text-foreground transition-colors hover:text-primary hover:underline"
              >
                {name}
              </Link>
            ) : (
              <span className="truncate text-sm font-medium text-foreground">
                {name}
              </span>
            ))}
          {role && (
            <Badge
              variant="outline"
              className="h-6 shrink-0 border-border/60 px-1.5 text-xs font-normal text-muted-foreground"
            >
              {role}
            </Badge>
          )}
        </div>
      </div>

      {trailing && <div className="shrink-0">{trailing}</div>}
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
  const panelId = React.useId();

  if (!contributors || contributors.length === 0) return null;

  const [first, ...rest] = contributors;
  const hasMore = rest.length > 0;

  return (
    <div className="w-full max-w-84 rounded-sm flex flex-col gap-1 bg-transparent">
      <CollaboratorRow
        contributor={first}
        trailing={
          hasMore ? (
            <Button
              variant="outline"
              size="sm"
              aria-label={
                expanded
                  ? "Hide collaborators"
                  : `Show ${rest.length} more collaborators`
              }
              aria-expanded={expanded}
              aria-controls={panelId}
              onClick={() => setExpanded((prev) => !prev)}
              className="group h-6 gap-1 rounded-full px-1.5 text-xs font-medium tracking-tight focus-visible:ring-1"
            >
              <span>{expanded ? "Hide" : `+${rest.length}`}</span>
              {expanded ? (
                <ChevronUp
                  aria-hidden="true"
                  className="h-3 w-3 text-muted-foreground transition-transform duration-200 ease-out group-hover:text-foreground"
                />
              ) : (
                <ChevronDown
                  aria-hidden="true"
                  className="h-3 w-3 text-muted-foreground transition-transform duration-200 ease-out group-hover:text-foreground"
                />
              )}
            </Button>
          ) : undefined
        }
      />

      {hasMore && (
        <div
          id={panelId}
          role="list"
          aria-hidden={!expanded}
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
            expanded
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden">
            <ul role="list" className="flex flex-col gap-1">
              {expanded &&
                rest.map((contributor, index) => (
                  <li key={`${contributor.author}-${index}`} role="listitem">
                    <CollaboratorRow contributor={contributor} />
                  </li>
                ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
