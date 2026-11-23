import DiscussionHeatTable from "@/components/Discussions/discussions-heat-table";
import { fetchAllDiscussions } from "@/lib/fetch";
import Link from "next/link";

export default async function DiscussionPage() {
  const monthAgo = new Date();

  monthAgo.setMonth(monthAgo.getMonth() - 1);

  const { data: discussions, error } = await fetchAllDiscussions({
    page: 1,
    pageSize: 10,
    by: "commentCount",
    dir: "desc",
    createdAtMin: monthAgo.toISOString(),
  });

  if (error) return <p>{error.message}</p>;

  return (
    <section>
      <DiscussionHeatTable items={discussions} />
    </section>
  );
}
