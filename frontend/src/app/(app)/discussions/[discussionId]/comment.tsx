import { Comment } from "@ft/shared/";
import CreateCommentForm from "./create-comment-form";

export default function DiscussionComment({ comment }: { comment: Comment }) {
  return (
    <>
      <p>content: {comment.content}</p>
      <p>createdAt: {comment.createdAt.toString()}</p>
      <p>updatedAt: {comment.updatedAt?.toString()}</p>
      <p>discussionId: {comment.discussionId}</p>
      <p>id: {comment.id}</p>
      <p>parentId: {comment.parentId}</p>
      <p>status: {comment.status}</p>
      <p>userId: {comment.userId}</p>
      <CreateCommentForm
        discussionId={comment.discussionId}
        parentId={comment.id}
      />
    </>
  );
}
