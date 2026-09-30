import { fetchDiscussionById } from "@/lib/fetch";
import Comment from "./comment";
import CreateCommentForm from "./create-comment-form";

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

      <p>Reply to original form:</p>
      <CreateCommentForm
        discussionId={discussionId}
        parentId={data.comments[0].id}
      />
    </>
  );
}
