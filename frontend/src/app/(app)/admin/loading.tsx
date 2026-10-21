import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section>
      <div className="grid grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent>
            <Skeleton className="w-1/4 h-4" />
            <Skeleton className="w-1/2 h-6" />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Skeleton className="w-1/4 h-4" />
            <Skeleton className="w-1/2 h-6" />
          </CardContent>
        </Card>
      </div>
      <div className="flex w-full flex-col gap-10">
        {Array.from({ length: 10 }).map((_, index) => (
          <div className="px-6 flex gap-8" key={index}>
            <div className="flex flex-1 max-w-64 items-center gap-4">
              <Skeleton className="size-8 shrink-0 rounded-full" />
              <div className="grid gap-2">
                <Skeleton className="h-4 w-25" />
                <Skeleton className="h-4 w-38" />
              </div>
            </div>
            <Skeleton className="mr-5 h-4 w-10" />
            <Skeleton className="mr-12 size-4 rounded-full" />
            <Skeleton className="mr-2 h-4 w-12" />
            <Skeleton className="mr-8 h-4 w-30" />
            <Skeleton className="size-4 rounded-full" />
          </div>
        ))}
      </div>
    </section>
  );
}
