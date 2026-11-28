import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section>
      <Card className="flex flex-col gap-0 p-0 sm:flex-row mb-5 border">
        {/* Cover column */}
        <div className="flex w-full min-w-40 max-w-56 flex-col gap-2 self-center p-4 sm:items-stretch sm:self-auto">
          <Skeleton className="aspect-[2/3] w-full rounded-sm" />
          {/* Download button */}
          <Skeleton className="h-12 w-full" />
          {/* Favourite button */}
          <Skeleton className="h-12 w-full" />
          {/* User ratings */}
          <Skeleton className="h-6 w-2/3 self-center" />
        </div>

        {/* Details */}
        <div className="min-w-0 flex-1 sm:border-l">
          <div className="flex flex-col gap-2 p-4">
            {/* Last edited */}
            <div className="pt-1 pb-3">
              <Skeleton className="h-4 w-32" />
            </div>
            {/* Ratings */}
            <Skeleton className="h-5 w-28" />
            {/* Title */}
            <Skeleton className="h-14 w-3/4 max-w-lg" />
            {/* Collaborators */}
            <Skeleton className="h-8 w-48" />
          </div>

          {/* Description  */}
          <div className="flex flex-col gap-5 border-b px-4 py-5">
            <div className="flex h-20 flex-col gap-2 overflow-hidden">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <Skeleton className="h-5 w-20" />
          </div>

          {/* Tags */}
          <div className="flex flex-col px-4 py-5">
            <div className="flex flex-wrap gap-1.5">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-6 w-14 rounded-full" />
            </div>
          </div>

          {/* Metadata strip */}
          <div className="flex flex-row border-t">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={
                  i === 0
                    ? "flex flex-1 flex-col items-start gap-2 bg-muted/30 p-4"
                    : "flex flex-1 flex-col items-start gap-2 border-l border-border/60 bg-muted/30 p-4"
                }
              >
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-6 w-24" />
              </div>
            ))}
          </div>
        </div>
      </Card>
      <Card className="flex flex-col p-0 sm:flex-row border">
        <div className="flex flex-col rounded-md grow bg-card">
          {/* Header*/}
          <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center w-full sm:justify-between">
            <Skeleton className="h-6 w-32" />
            <div className="flex gap-2">
              <Skeleton className="h-9 w-48" />
              <Skeleton className="h-9 w-28" />
            </div>
          </div>

          {/* Items */}
          <ul className="flex flex-col divide-y">
            {Array.from({ length: 2 }).map((_, i) => (
              <li key={i} className="flex flex-col gap-2 p-4">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/3" />
              </li>
            ))}
          </ul>

          {/* Pagination */}
          <div className="flex justify-center gap-2 border-t p-4">
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-8 w-8" />
          </div>
        </div>
      </Card>
    </section>
  );
}
