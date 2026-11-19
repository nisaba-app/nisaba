import { Skeleton } from "@/components/ui/skeleton";

const BUCKETS = [
  { key: "books", kind: "book", rows: 3 },
  { key: "authors", kind: "author", rows: 3 },
  { key: "users", kind: "user", rows: 3 },
] as const;

export default function Loading() {
  return (
    <section aria-busy="true">
      <span className="sr-only">Loading search results…</span>

      <header className="mb-8">
        <Skeleton className="h-10 w-72 max-w-full" />
        <div className="mt-1 flex h-5 items-center">
          <Skeleton className="h-3.5 w-56 max-w-full" />
        </div>
      </header>

      <div>
        {BUCKETS.map((bucket) => (
          <section key={bucket.key} className="mb-10">
            <div className="mb-3 flex h-5 items-center">
              <Skeleton className="h-3 w-20" />
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-sm sm:grid-cols-1">
              {Array.from({ length: bucket.rows }).map((_, i) =>
                bucket.kind === "user" ? (
                  <div
                    key={i}
                    className="col-span-2 flex items-center gap-3 rounded-sm border bg-card p-3 sm:col-span-1"
                  >
                    <Skeleton className="size-10 shrink-0 rounded-full" />
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <Skeleton className="h-4 w-1/3" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                  </div>
                ) : (
                  <div key={i} className="contents">
                    <div className="flex flex-col gap-2 rounded-sm border bg-card p-2 sm:hidden">
                      {bucket.kind === "book" ? (
                        <Skeleton className="aspect-[2/3] w-full rounded-sm" />
                      ) : (
                        <Skeleton className="aspect-square w-full rounded-full" />
                      )}
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                    <div className="hidden gap-4 rounded-sm border bg-card p-4 sm:flex">
                      {bucket.kind === "book" ? (
                        <Skeleton className="h-28 w-20 shrink-0 rounded-sm" />
                      ) : (
                        <Skeleton className="size-20 shrink-0 rounded-full" />
                      )}
                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <Skeleton className="h-6 w-2/3" />
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                      </div>
                    </div>
                  </div>
                ),
              )}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
