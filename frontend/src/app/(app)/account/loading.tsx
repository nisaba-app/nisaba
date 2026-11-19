import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section aria-busy="true">
      <span className="sr-only">Loading search results…</span>
    </section>
  );
}
