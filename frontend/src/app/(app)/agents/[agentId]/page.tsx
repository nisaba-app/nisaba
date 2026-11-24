import { fetchAgent } from "@/lib/fetch";

import { AgentDetail } from "@/components/Agents/agents-detail";
import ErrorMessage from "@/components/Error/error-message";
import { BooksRail } from "@/components/Books/book-rail";
import { buildSearchHref } from "@/lib/search/url-params";
import { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ agentId: string }>;
}): Promise<Metadata> {
  const { agentId } = await params;
  const { data } = await fetchAgent(agentId);
  return {
    title: data?.name || "Agent not found",
    description: data?.bio || "No description",
  };
}

export default async function AgentPage({
  params,
}: {
  params: Promise<{ agentId: string }>;
}) {
  const { agentId } = await params;

  const { data, error } = await fetchAgent(agentId);

  if (error)
    return <ErrorMessage message={error.message} status={error.status} />;

  const books = data.booksCover.map(({ id, title, cover }) => ({
    id,
    title,
    cover,
    author: data.name,
  }));

  const viewAllBooksHref = buildSearchHref({
    query: "",
    category: "Books",
    order: "Popular",
    domainValues: [],
    genreValues: [],
    topicValues: [],
    langCodeValues: [],
    author: data.name,
  });

  return (
    <section className="flex flex-col gap-4">
      <AgentDetail agent={data} />
      <BooksRail
        books={books}
        title="Author of"
        viewMoreHref={viewAllBooksHref}
        itemProps={{
          layout: "stacked",
          showTitle: true,
          showCover: true,
        }}
      />
    </section>
  );
}
