"use client";

import { useSearchStore } from "./search-store";

/**
 * Dims and blurs the page while the search dropdown is open.
 * Rendered as a sibling of the navbar.
 */
export function SearchBackdrop() {
  const { dropdownOpen, closeSearch } = useSearchStore();

  if (!dropdownOpen) return null;

  return (
    <div
      data-search-backdrop=""
      aria-hidden="true"
      onClick={closeSearch}
      className="fixed inset-0 z-40 bg-black/10 backdrop-blur-sm transition-opacity duration-300 ease-out"
    />
  );
}
