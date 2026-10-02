import { Comment } from "@/types";
import CommentItem from "./comment-item";
import { flattenThread } from "@/schemas/comments";

const indent = ["ml-0", "ml-20", "ml-40", "ml-80"];
const max_depth = indent.length - 1;

type Props = {
  comments: Comment[];
  discussionId: string;
};

function computeDepths(comments: Comment[]) {
  const byId = new Map(comments.map((c) => [c.id, c]));
  const depths = new Map<string, number>();

  function getDepth(c: Comment): number {
    const catched = depths.get(c.id);
    if (catched !== undefined) return catched;

    const parent = c.parentId ? byId.get(c.parentId) : undefined;
    const depth = parent ? getDepth(parent) +1 : 0;

    depths.set(c.id, depth);
    return depth;
  }

  comments.forEach(getDepth);
  return depths;
}

export default function CommentList({ comments, discussionId }: Props) {
  const thread = flattenThread(comments)
    .filter(({ comment }) => comment.status === "visible");
  return (
    <>
      {thread.map(({ comment, depth }) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          discussionId={discussionId}
          className={indent[Math.min(depth, max_depth)]}
        />
      ))}
    </>
  );
}
