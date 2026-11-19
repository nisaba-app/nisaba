import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section>
      <span className="sr-only">Loading discussion results…</span>
      <Skeleton className="h-32 w-full border mb-3" />
      <div className="flex items-center gap-2 mb-3 sm:items-stretch sm:self-auto">
        <Skeleton className="aspect-square rounded-full w-8" />
        <Skeleton className="h-8 w-30" />
        <span className="shimmer-color-gray-500"> • </span>
        <Skeleton className="h-6 w-20 border" />
      </div>
      <div className="flex flex-row justify-between mb-3 sm:items-stretch sm:self-auto">
        <Skeleton className="h-12 w-100" />
        <Skeleton className="h-8 w-8" />
      </div>
      <Skeleton className="h-10 w-150 mb-3" />
      <div className="flex flex-row items-center gap-3 mb-3 sm:items-stretch sm:self-auto">
        <Skeleton className="h-6 w-12" />
        <Skeleton className="h-6 w-8" />
        <Skeleton className="h-6 w-12" />
      </div>
      <Skeleton className="w-full h-12 mb-8" />

      <Card>
        <ul className="flex flex-col">
          {Array.from({ length: 2 }).map((_, i) => (
            <li key={i} className="flex flex-col p-0">
              <div className="flex items-center gap-2 mb-2 sm:items-stretch sm:self-auto">
                <Skeleton className="aspect-square rounded-full w-8" />
                <Skeleton className="h-8 w-30" />
                <Skeleton className="h-8 w-10" />
                <span className="shimmer-color-gray-500"> • </span>
                <Skeleton className="h-6 w-20 border" />
              </div>
              <div className="pl-10">
                <Skeleton className="w-full h-10" />
              </div>
              <div className="flex items-center gap-2 mt-1 pl-10 mb-5 sm:items-stretch sm:self-auto">
                <Skeleton className="h-6 w-12" />
                <Skeleton className="h-6 w-8" />
                <Skeleton className="h-6 w-12" />
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
