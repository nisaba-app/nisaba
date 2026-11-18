import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section className="flex flex-col gap-4">
      <span className="sr-only">Loading author…</span>

      <Card className="gap-0 sm:flex-row">
        {/* Portrait rail */}
        <div className="w-full min-w-40 max-w-56 p-4">
          <Skeleton className="w-full aspect-[2/3]" />
        </div>

        {/* Details */}
        <div className="flex-1 sm:border-l">
          <header className="flex flex-col gap-3 border-b px-4 py-5">
            {/* Last edited */}
            <Skeleton className="h-4 w-32" />
            {/* Name */}
            <Skeleton className="h-14 w-3/4" />
            {/* Aliases */}
            <div className="flex flex-col gap-2 pt-1">
              <Skeleton className="h-4 w-24" />
              <div className="flex flex-wrap gap-1.5">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-6 w-28" />
                <Skeleton className="h-6 w-16" />
              </div>
            </div>
          </header>

          {/* Biography */}
          <section className="flex flex-col gap-2 border-b px-4 py-5">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-2/3" />
          </section>

          {/* External links */}
          <section className="flex flex-wrap gap-2 border-b px-4 py-5">
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-8 w-32" />
          </section>

          {/* Metadata */}
          <div className="flex flex-col sm:flex-row">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={
                  i === 0
                    ? "flex flex-1 flex-col gap-2 p-4"
                    : "flex flex-1 flex-col gap-2 border-t p-4 sm:border-l sm:border-t-0"
                }
              >
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-5 w-24" />
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Books rail */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex w-32 shrink-0 flex-col gap-2">
              <Skeleton className="aspect-[2/3] w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
