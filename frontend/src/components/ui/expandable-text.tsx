"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COLLAPSED_LINES = 2;

/** Resolves the content's line height, including `line-height: normal`. */
function getLineHeight(element: HTMLElement): number {
  const styles = getComputedStyle(element);
  const resolved = Number.parseFloat(styles.lineHeight);
  if (Number.isFinite(resolved)) return resolved;

  const probe = document.createElement("span");
  probe.textContent = "Mg";
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  probe.style.whiteSpace = "nowrap";
  probe.style.fontFamily = styles.fontFamily;
  probe.style.fontSize = styles.fontSize;
  probe.style.fontStyle = styles.fontStyle;
  probe.style.fontWeight = styles.fontWeight;
  probe.style.letterSpacing = styles.letterSpacing;
  element.appendChild(probe);
  const height = probe.getBoundingClientRect().height;
  probe.remove();
  return height;
}

/**
 * Text collapsed to two lines with a fade and toggle, but only when the
 * content actually overflows that height.
 */
export function ExpandableText({
  children,
  className,
  contentClassName,
}: {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  const contentId = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [collapsedHeight, setCollapsedHeight] = useState<number | null>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const measure = () => {
      const limit = getLineHeight(content) * COLLAPSED_LINES;
      setCollapsedHeight(limit);
      setIsOverflowing(content.scrollHeight > limit + 1);
    };

    measure();

    // jsdom and older browsers have no ResizeObserver; the initial measure still applies.
    if (typeof ResizeObserver === "undefined") return;

    // Also catches async content swaps (e.g. Suspense), font loading and resizes.
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => observer.disconnect();
  }, [children]);

  const clamped = isOverflowing && !expanded;

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <div className="relative">
        <div
          className={cn(
            "overflow-hidden transition-[max-height] duration-300 ease-in-out",
            contentClassName,
            expanded && "max-h-[2000px]",
            !expanded && collapsedHeight === null && "max-h-[2lh]",
          )}
          style={
            clamped ? { maxHeight: collapsedHeight ?? undefined } : undefined
          }
        >
          <div id={contentId} ref={contentRef} className="w-full min-w-0">
            {children}
          </div>
        </div>

        {isOverflowing && (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 h-8 translate-y-3 bg-linear-to-t from-card to-transparent transition-opacity duration-300 ease-in-out",
              expanded ? "opacity-0" : "opacity-100",
            )}
          />
        )}
      </div>

      {isOverflowing && (
        <Button
          variant="link"
          size="xs"
          className="min-h-11 w-fit gap-1 self-start p-0 text-sm transition-colors duration-200"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-controls={contentId}
        >
          {expanded ? "Show less" : "Read More"}
          <ChevronDown
            className={cn(
              "size-3 transition-transform duration-300 ease-in-out",
              expanded && "rotate-180",
            )}
          />
        </Button>
      )}
    </div>
  );
}
