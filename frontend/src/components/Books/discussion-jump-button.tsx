"use client";

import { useEffect, useState } from "react";
import { MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function DiscussionJumpButton({ targetId }: { targetId: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;

    if (typeof IntersectionObserver === "undefined") {
      const update = () => {
        const rect = target.getBoundingClientRect();
        setShow(rect.bottom <= 0 || rect.top >= window.innerHeight);
      };
      update();
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      return () => {
        window.removeEventListener("scroll", update);
        window.removeEventListener("resize", update);
      };
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setShow(!entry.isIntersecting);
      },
      { threshold: 0 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [targetId]);

  function jumpToDiscussions() {
    const target = document.getElementById(targetId);
    if (!target) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    target.focus({ preventScroll: true });
    target.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <Button
      type="button"
      size="lg"
      aria-label="Jump to discussions"
      aria-controls={targetId}
      aria-hidden={!show}
      inert={!show}
      tabIndex={show ? 0 : -1}
      onClick={jumpToDiscussions}
      className={cn(
        "fixed bottom-[calc(1rem_+_env(safe-area-inset-bottom))] left-1/2 z-40 h-12 max-w-[calc(100vw-2rem)] -translate-x-1/2 gap-2.5 px-5 text-base shadow-lg transition-all duration-300 ease-out sm:bottom-(--page-edge-gap) sm:left-auto sm:right-(--page-edge-gap) sm:h-9 sm:translate-x-0 sm:gap-1.5 sm:px-2.5 sm:text-sm",
        show
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0",
      )}
    >
      <MessagesSquare className="size-5 sm:size-4" aria-hidden="true" />
      Discussions
    </Button>
  );
}
