"use client";

import { useSearchStore } from "./search-store";

export function SearchBackdrop() {
  const { dropdownOpen, closeSearch } = useSearchStore();

  if (!dropdownOpen) return null;

  return (
    <div
      data-search-backdrop=""
      aria-hidden="true"
      onClick={closeSearch}
      className="fixed inset-0 z-40 bg-scrim backdrop-blur-sm transition-opacity duration-300 ease-out"
    />
  );
}
