import { fetchDiscussionById } from "@/lib/fetch";
import CreateCommentForm from "./create-comment-form";
import { buildTree } from "@/schemas/comments";
import CommentTree from "@/components/Comments/comment-tree";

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
      <p>Reply to original form:</p>
      <CreateCommentForm discussionId={discussionId} parentId={null} />
      <p>title: {data.title}</p>
      {data.comments && (
        //<CommentList comments={data.comments} discussionId={discussionId}
        <CommentTree
          nodes={buildTree(data.comments)}
          discussionId={discussionId}
        />
      )}
    </>
  );
}
