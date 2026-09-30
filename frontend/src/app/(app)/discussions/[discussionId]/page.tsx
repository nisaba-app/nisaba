import { fetchDiscussionById } from "@/lib/fetch";
import Comment from "./comment";

export default async function DiscussionPage({
  params,
}: {
  params: Promise<{ discussionId: string }>;
}) {
  const { discussionId } = await params;
  const { data, error } = await fetchDiscussionById(discussionId);

  if (error) return <p>Error: {error.message}</p>;

  return (
    <>
      <p>discussionId: {discussionId}</p>
      <p>title: {data.title}</p>
      {data.comments &&
        data.comments.map((c) => {
          if (c.status == "visible") return <Comment key={c.id} comment={c} />;
        })}
    </>
  );
}
