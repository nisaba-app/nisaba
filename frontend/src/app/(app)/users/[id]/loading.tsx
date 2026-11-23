import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div className="overflow-hidden rounded-sm border bg-card">
        <Skeleton className="h-24 w-full rounded-none" />
        <div className="flex flex-col items-center gap-5 px-5 pb-6 sm:-mt-10 sm:flex-row sm:items-end sm:px-6">
          <Skeleton className="size-32 shrink-0 rounded-full ring-4 ring-background sm:size-40" />
          <div className="flex flex-1 flex-col items-center gap-3 sm:items-start">
            <Skeleton className="h-10 w-56" />
            <Skeleton className="h-5 w-44" />
          </div>
          <Skeleton className="h-8 w-32" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1].map((card) => (
          <div
            key={card}
            className="min-h-64 overflow-hidden rounded-sm border bg-card"
          >
            <div className="border-b px-4 py-3">
              <Skeleton className="h-5 w-32" />
            </div>
            <div className="space-y-1 p-2">
              {[0, 1, 2].map((row) => (
                <Skeleton key={row} className="h-8 w-full" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
