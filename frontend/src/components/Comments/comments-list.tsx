import { Comment } from "@/types";
import CommentItem from "./comment-item";
import { flattenThread } from "@/schemas/comments";

const indent = ["ml-0", "ml-20", "ml-40", "ml-80"];
const max_depth = indent.length - 1;

type Props = {
  comments: Comment[];
  discussionId: string;
};

export default function CommentList({ comments, discussionId }: Props) {
  const thread = flattenThread(comments)
    .filter(({ comment }) => comment.status === "visible");
  return (
    <>
      {thread.map(({ comment, depth, deleted }) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          deleted={deleted}
          discussionId={discussionId}
          className={indent[Math.min(depth, max_depth)]}
        />
      ))}
    </>
  );
}
