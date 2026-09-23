"use client";

import { usePathname } from "next/navigation";
import {
  Pagination as RootPagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export default function Pagination({
  size = 5,
  totalPages,
  page,
}: {
  size?: number;
  totalPages: number;
  page: number;
}) {
  const pathName = usePathname();
  if (totalPages <= 1) return null;

  const half = Math.floor(size / 2);
  let start = Math.max(1, page - half);
  const end = Math.min(totalPages, start + size - 1);
  start = Math.max(1, end - size + 1); // re-clamp start if end got capped

  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  return (
    <RootPagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={`${pathName}?page=${page - 1}`}
            disabled={page <= 1}
          />
        </PaginationItem>
        {pages.map((p) => (
          <PaginationItem key={p}>
            <PaginationLink href={`${pathName}?page=${p}`} isActive={page == p}>
              {p}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            href={`${pathName}?page=${page + 1}`}
            disabled={page == totalPages}
          />
        </PaginationItem>
      </PaginationContent>
    </RootPagination>
  );
}
