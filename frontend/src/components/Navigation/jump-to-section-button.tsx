"use client";

import { useEffect, useState } from "react";
import { BookOpen, MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const icons = {
  books: BookOpen,
  discussions: MessagesSquare,
};

export interface JumpToSectionButtonProps {
  targetId: string;
  label: string;
  icon: keyof typeof icons;
}

/** Floating shortcut that appears when the target section is off-screen. */
export function JumpToSectionButton({
  targetId,
  label,
  icon,
}: JumpToSectionButtonProps) {
  const [show, setShow] = useState(false);
  const Icon = icons[icon];

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setShow(!entry.isIntersecting);
      },
      { threshold: 0 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [targetId]);

  function jumpToSection() {
    const target = document.getElementById(targetId);
    if (!target) return;

    target.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    target.scrollIntoView({
      block: "start",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  return (
    <Button
      type="button"
      size="lg"
      aria-label={`Jump to ${label.toLowerCase()}`}
      aria-controls={targetId}
      inert={!show}
      onClick={jumpToSection}
      className={cn(
        "fixed bottom-[calc(1rem_+_env(safe-area-inset-bottom))] left-1/2 z-40 h-12 max-w-[calc(100vw-2rem)] -translate-x-1/2 gap-2.5 px-5 text-base shadow-lg transition-all duration-300 ease-out sm:bottom-(--page-edge-gap) sm:left-auto sm:right-(--page-edge-gap) sm:h-9 sm:translate-x-0 sm:gap-1.5 sm:px-2.5 sm:text-sm",
        show
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0",
      )}
    >
      <span className="[&_svg]:size-5 sm:[&_svg]:size-4" aria-hidden="true">
        <Icon />
      </span>
      {label}
    </Button>
  );
}
