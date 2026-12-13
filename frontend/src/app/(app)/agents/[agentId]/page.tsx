import { fetchAgent } from "@/lib/fetch";

import { AgentDetail } from "@/components/Agents/agents-detail";
import ErrorMessage from "@/components/Error/error-message";
import { BooksRail } from "@/components/Books/book-rail";
import { JumpToSectionButton } from "@/components/Navigation/jump-to-section-button";
import { buildSearchHref } from "@/lib/search/url-params";
import { Metadata } from "next";
import { truncateText } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ agentId: string }>;
}): Promise<Metadata> {
  const { agentId } = await params;
  const { data } = await fetchAgent(agentId);
  return {
    title: data?.name || "Agent not found",
    description: data?.bio ? truncateText(data.bio) : "No description",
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
      {books.length > 0 && (
        <>
          <section
            id="agent-books"
            aria-label="Author of"
            tabIndex={-1}
            className="scroll-mt-36 focus:outline-none"
          >
            <BooksRail
              books={books}
              title="Author of"
              description={`Books written by ${data.name}.`}
              viewMoreHref={viewAllBooksHref}
              itemProps={{
                layout: "stacked",
                showTitle: true,
                showCover: true,
              }}
            />
          </section>
          <JumpToSectionButton
            targetId="agent-books"
            label="Books"
            icon="books"
          />
        </>
      )}
    </section>
  );
}
