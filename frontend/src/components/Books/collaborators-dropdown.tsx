"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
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
        "flex h-9 items-center justify-between gap-2 px-2.5 bg-card transition-colors hover:bg-muted/40",
        className
      )}
    >
      {contributor.agentId ? (
        <Link
          href={`/agents/${contributor.agentId}`}
          className="flex min-w-0 flex-1 items-center gap-2 no-underline"
        >
          <Avatar className="h-5.5 w-5.5 shrink-0 rounded-full border border-border/60 text-[10px]">
            <AvatarFallback className="bg-muted text-[10px] font-medium text-muted-foreground">
              {initialsOf(name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 items-center gap-1.5">
            {name && (
              <span className="truncate text-xs font-medium text-foreground transition-colors hover:text-primary hover:underline">
                {name}
              </span>
            )}
            {role && (
              <Badge
                variant="outline"
                className="h-4.5 shrink-0 border-border/60 px-1.5 text-[10px] font-normal text-muted-foreground"
              >
                {role}
              </Badge>
            )}
          </div>
        </Link>
      ) : (
        <div className="flex min-w-0 items-center gap-2">
          <Avatar className="h-5.5 w-5.5 shrink-0 rounded-full border border-border/60 text-[10px]">
            <AvatarFallback className="bg-muted text-[10px] font-medium text-muted-foreground">
              {initialsOf(name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 items-center gap-1.5">
            {name && (
              <span className="truncate text-xs font-medium text-foreground">
                {name}
              </span>
            )}
            {role && (
              <Badge
                variant="outline"
                className="h-4.5 shrink-0 border-border/60 px-1.5 text-[10px] font-normal text-muted-foreground"
              >
                {role}
              </Badge>
            )}
          </div>
        </div>
      )}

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
    <div className="w-full max-w-[320px] overflow-hidden rounded-sm border border-border bg-card">
      {/* Primary Contributor Row */}
      <CollaboratorRow
        contributor={first}
        trailing={
          hasMore ? (
            <Button
              variant="outline"
              size="sm"
              aria-expanded={expanded}
              aria-controls={panelId}
              onClick={() => setExpanded((prev) => !prev)}
              className="group h-5.5 gap-1 rounded-full px-1.5 text-[11px] font-medium tracking-tight focus-visible:ring-1"
            >
              <span>{expanded ? "Hide" : `+${rest.length}`}</span>
              {/* Only ONE single chevron indicator */}
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "h-3 w-3 text-muted-foreground transition-transform duration-200 ease-out group-hover:text-foreground",
                  expanded && "rotate-180"
                )}
              />
            </Button>
          ) : undefined
        }
      />

      {/* Fluid expansion using CSS Grid (Never gets stuck at height: 0) */}
      {hasMore && (
        <div
          id={panelId}
          aria-hidden={!expanded}
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
            expanded
              ? "grid-rows-[1fr] opacity-100 border-t border-border/60"
              : "grid-rows-[0fr] opacity-0 border-t-0"
          )}
        >
          <div className="overflow-hidden">
            <ul
              role="list"
              className="flex flex-col divide-y divide-border/40 bg-muted/15"
            >
              {rest.map((contributor, index) => (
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