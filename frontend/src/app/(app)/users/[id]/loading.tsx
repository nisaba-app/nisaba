import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section className="flex flex-col gap-4 pb-4">
      <div className="flex flex-col overflow-hidden rounded-sm border bg-card sm:flex-row">
        <div className="flex w-full items-center justify-center p-4 sm:w-52 sm:shrink-0">
          <div className="relative mb-3">
            <Skeleton className="size-40 rounded-sm sm:size-44" />
            <Skeleton className="absolute -bottom-3 left-1/2 h-6 w-20 -translate-x-1/2 rounded-4xl ring-2 ring-card" />
          </div>
        </div>
        <div className="min-w-0 flex-1 sm:border-l">
          <div className="flex flex-col items-center gap-2 border-b px-4 py-5 text-center sm:items-start sm:text-left">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-12 w-56" />
          </div>
          <div className="px-4 py-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 sm:justify-start">
                <Skeleton className="h-6 w-36" />
                <Skeleton className="h-6 w-36" />
              </div>
              <div className="flex justify-center gap-2 sm:justify-start">
                <Skeleton className="h-9 w-24" />
                <Skeleton className="h-9 w-28" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1].map((card) => (
          <div key={card} className="overflow-hidden rounded-sm border bg-card">
            <div className="border-b px-4 py-4">
              <Skeleton className="h-7 w-32" />
            </div>
            <div className="space-y-4 p-4">
              {[0, 1, 2].map((row) => (
                <Skeleton key={row} className="h-8 w-full" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
