import { useEffect, type RefObject } from "react";

export function useClickOutside<T extends HTMLElement>(
  ref: RefObject<T | null> | RefObject<T | null>[],
  handler: () => void,
): void {
  useEffect(() => {
    function listener(event: MouseEvent) {
      const refs = Array.isArray(ref) ? ref : [ref];
      for (const r of refs) {
        const el = r.current;
        if (el && el.contains(event.target as Node)) return;
      }
      handler();
    }
    document.addEventListener("mousedown", listener);
    return () => document.removeEventListener("mousedown", listener);
  }, [ref, handler]);
}
