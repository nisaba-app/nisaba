"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Biography prose styled like the book detail's Description block. */
export function BiographyDescription({ children }: { children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="flex flex-col gap-5">
      <div className="relative">
        <div
          className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${expanded ? "max-h-[2000px]" : "max-h-20"}`}
        >
          <div className="text-sm leading-5 text-foreground">{children}</div>
        </div>
        <div
          className={`absolute right-0 bottom-0 left-0 h-16 bg-linear-to-t from-card to-transparent pointer-events-none transition-opacity duration-300 ease-in-out ${expanded ? "opacity-0" : "opacity-100"}`}
        />
      </div>

      <Button
        variant="link"
        size="xs"
        className="h-auto w-fit gap-1 self-start p-0 text-sm transition-colors duration-200"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        {expanded ? "Show less" : "Read More"}
        <ChevronDown
          className={`size-3 transition-transform duration-300 ease-in-out ${expanded ? "rotate-180" : ""}`}
        />
      </Button>
    </div>
  );
}
