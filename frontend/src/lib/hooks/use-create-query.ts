"use client";

import { usePathname, useSearchParams } from "next/navigation";

export function useCreateQuery() {
  const pathName = usePathname();
  const searchParams = useSearchParams();

  function createQueryString(name: string, value?: string | number) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(name, String(value));
    else params.delete(name);
    return params.toString();
  }

  function createQueryURL(name: string, value?: string | number) {
    return pathName + "?" + createQueryString(name, value);
  }

  return { createQueryString, createQueryURL };
}
