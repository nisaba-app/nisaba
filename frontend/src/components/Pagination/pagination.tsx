"use client";

import type { MouseEvent } from "react";
import {
  Pagination as RootPagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";
import { useCreateQuery } from "@/lib/hooks/use-create-query";

/* Uses `useCreateQuery` (`useSearchParams`): callers must wrap this in
   <Suspense>. A boundary inside this component would be below the hook
   call, so it cannot catch the CSR bailout. */
export default function Pagination({
  totalPages,
  page,
  ellipsis = false,
  size = ellipsis ? 3 : 5,
  onPageChange,
}: {
  totalPages: number;
  page: number;
  ellipsis?: boolean;
  size?: number;
  onPageChange?: (page: number) => void;
}) {
  const { createQueryURL } = useCreateQuery();
  if (totalPages <= 1) return null;

  function pageProps(p: number) {
    if (!onPageChange) return { href: createQueryURL("page", p) };
    return {
      href: "#",
      onClick: (event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault();
        onPageChange(p);
      },
    };
  }

  const half = Math.floor(size / 2);
  let start = Math.max(1, page - half);
  const end = Math.min(totalPages, start + size - 1);
  start = Math.max(1, end - size + 1); // re-clamp start if end got capped

  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  return (
    <RootPagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious {...pageProps(page - 1)} disabled={page <= 1} />
        </PaginationItem>
        {ellipsis && !pages.includes(1) && (
          <PaginationItem>
            <PaginationLink
              {...pageProps(1)}
              isActive={page == 1}
              aria-label="Page 1"
            >
              1
            </PaginationLink>
          </PaginationItem>
        )}
        {ellipsis && !pages.includes(1) && pages[0] != 2 && (
          <PaginationEllipsis />
        )}
        {pages.map((p) => (
          <PaginationItem key={p}>
            <PaginationLink
              {...pageProps(p)}
              isActive={page == p}
              aria-label={`Page ${p}`}
            >
              {p}
            </PaginationLink>
          </PaginationItem>
        ))}
        {ellipsis &&
          !pages.includes(totalPages) &&
          pages.at(-1) != totalPages - 1 && <PaginationEllipsis />}
        {ellipsis && !pages.includes(totalPages) && (
          <PaginationItem>
            <PaginationLink
              {...pageProps(totalPages)}
              isActive={page == totalPages}
              aria-label={`Page ${totalPages}`}
            >
              {totalPages}
            </PaginationLink>
          </PaginationItem>
        )}
        <PaginationItem>
          <PaginationNext
            {...pageProps(page + 1)}
            disabled={page == totalPages}
          />
        </PaginationItem>
      </PaginationContent>
    </RootPagination>
  );
}
