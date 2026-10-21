import { fetchDiscussionById } from "@/lib/fetch";
import CreateCommentForm from "./create-comment-form";
import { buildTree } from "@/schemas/comments";
import CommentTree from "@/components/Comments/comment-tree";
import ErrorMessage from "@/components/Error/error-message";

export default async function DiscussionPage({
  params,
}: {
  params: Promise<{ discussionId: string }>;
}) {
  const { discussionId } = await params;
  const { data, error } = await fetchDiscussionById(discussionId);

  if (error) return <ErrorMessage message={error.message} />;

  return (
    <section>
      <p>Reply to original form:</p>
      <CreateCommentForm discussionId={discussionId} parentId={null} />
      <p>title: {data.title}</p>
      {data.comments && (
        <CommentTree
          nodes={buildTree(data.comments)}
          discussionId={discussionId}
        />
      )}
    </section>
  );
}
