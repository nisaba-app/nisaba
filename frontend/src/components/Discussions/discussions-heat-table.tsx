import type { DiscussionWithUser } from "@/types";
import DiscussionRow from "@/components/Discussions/discussion-row";

export default function DiscussionHeatTable({
  items,
}: {
  items: DiscussionWithUser[];
}) {
  return (
    <div className="flex flex-col divide-y rounded-sm border">
      {items.map((item) => (
        <DiscussionRow key={item.id} item={item} showBookTitle />
      ))}
    </div>
  );
}
