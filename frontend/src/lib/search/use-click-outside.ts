import { useEffect, useRef, type RefObject } from "react";

type AnyRef = RefObject<Element | null | undefined>;

export function useClickOutside(
  ref: AnyRef | AnyRef[],
  handler: (event: PointerEvent) => void,
): void {
  const savedHandler = useRef(handler);
  savedHandler.current = handler;

  const savedRef = useRef(ref);
  savedRef.current = ref;

  useEffect(() => {
    const listener = (event: PointerEvent) => {
      const path = event.composedPath();
      const refs = Array.isArray(savedRef.current)
        ? savedRef.current
        : [savedRef.current];

      const isInside = refs.some((r) => r.current && path.includes(r.current));

      if (!isInside) {
        savedHandler.current(event);
      }
    };

    document.addEventListener("pointerdown", listener);
    return () => document.removeEventListener("pointerdown", listener);
  }, []);
}
