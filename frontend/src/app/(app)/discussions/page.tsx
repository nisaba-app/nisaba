import DiscussionHeatTable from "@/components/Discussions/discussions-heat-table";
import ErrorMessage from "@/components/Error/error-message";
import { fetchAllDiscussions } from "@/lib/fetch";
import { Metadata } from "next";
import { H1 } from "@/components/Headings/headings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Discussions",
};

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

  if (error)
    return <ErrorMessage message={error.message} status={error.status} />;

  return (
    <section>
      <H1 variant="serif" size="3xl" className="mt-0">
        Discussions
      </H1>
      <DiscussionHeatTable items={discussions} />
    </section>
  );
}
