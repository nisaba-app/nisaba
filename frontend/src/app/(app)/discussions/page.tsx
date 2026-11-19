import { fetchAllDiscussions } from "@/lib/fetch";

export default async function DiscussionPage() {
  const { data, error } = await fetchAllDiscussions("");
  if (error) return <p>{error.message}</p>;
  const discussions = data
    .sort((a, b) => b.commentCount - a.commentCount)
    .slice(0, 10);
  return <section>{discussions.map((d) => JSON.stringify(d))}</section>;
}
