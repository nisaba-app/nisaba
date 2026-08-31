"use client";

import { Input } from "@/components/ui/input";
import { usePathname, useRouter } from "next/navigation";
import { ChangeEvent, SubmitEvent } from "react";

export default function SearchBar() {
  const router = useRouter();
  const pathname = usePathname();

  function handleSearch(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!e.target.search.value) return;
    router.push(pathname + "?title=" + e.target.search.value);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.value.length <= 3) return;
    router.push(pathname + "?title=" + e.target.value);
  }

  return (
    <form onSubmit={handleSearch}>
      <Input
        id="search"
        onChange={handleChange}
        placeholder="Search book by title"
      />
    </form>
  );
}
