"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback } from "react";

/* Uses `useSearchParams`: without a <Suspense> boundary Next can force
   client-side rendering and, in production, error on statically rendered
   routes. Wrap callers in <Suspense>. */

export function useCreateQuery(
  staticName?: string,
  staticValue?: string | number,
) {
  const pathName = usePathname();
  const searchParams = useSearchParams();

  const createQueryString = useCallback(
    (name: string, value?: string | number) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value !== undefined && value !== "") params.set(name, String(value));
      else params.delete(name);
      return params.toString();
    },
    [searchParams],
  );

  const createQueryURL = useCallback(
    (name: string, value?: string | number) => {
      const qs = createQueryString(name, value);
      return qs ? pathName + "?" + qs : pathName;
    },
    [pathName],
  );

  const href = staticName ? createQueryURL(staticName, staticValue) : "#";

  return { createQueryString, createQueryURL, href };
}
