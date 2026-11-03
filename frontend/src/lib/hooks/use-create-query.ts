"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback } from "react";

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

/* NOTES

useSearchParams and static rendering.
In the Next.js App Router, using useSearchParams in a client component without
a <Suspense> boundary can force the whole page into client-side rendering and,
in production builds, error out for statically rendered routes. If you’ve seen
a build warning about this, wrap the component that uses the hook in
<Suspense>. */
