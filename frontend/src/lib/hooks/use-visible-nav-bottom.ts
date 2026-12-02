"use client";

import * as React from "react";

// Tracks the bottom edge of the navbar that is currently on screen.
export function useVisibleNavBottom(fallback: string) {
  const [top, setTop] = React.useState<string | number>(fallback);

  React.useEffect(() => {
    const navs = Array.from(
      document.querySelectorAll<HTMLElement>("nav[data-variant]"),
    );

    function update() {
      for (const nav of navs) {
        const rect = nav.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setTop(rect.bottom);
          return;
        }
      }
      setTop(fallback);
    }

    update();
    window.addEventListener("resize", update);
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    navs.forEach((nav) => observer?.observe(nav));

    return () => {
      window.removeEventListener("resize", update);
      observer?.disconnect();
    };
  }, [fallback]);

  return top;
}
