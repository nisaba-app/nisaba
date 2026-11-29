import { Comment, CommentWithReplies } from "@/types";
import DateWithTooltip from "../Date/date";
import Avatar from "../Avatar/avatar";

export default function CommentHeader(props: {
  comment: Comment | CommentWithReplies;
  isOriginalPoster?: boolean;
}) {
  const { comment } = props;
  const visible = comment.status === "visible";
  const { user } = comment;
  return (
    <div className="flex items-center gap-2 text-sm">
      <Avatar user={user} link online name />
      <span> • </span>
      <DateWithTooltip date={comment?.createdAt} relative />
      {comment?.updatedAt && (
        <>
          <span className="text-xs">{" • "}</span>
          <span className="text-xs italic">
            {visible ? "Edited" : "Deleted"}{" "}
            <DateWithTooltip date={comment?.updatedAt} relative />
          </span>
        </>
      )}
    </div>
  );
}
