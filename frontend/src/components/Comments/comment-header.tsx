import { Badge } from "../ui/badge";
import { Comment, CommentWithReplies } from "@/types";
import { cn } from "cn";
import DateWithTooltip from "../Date/date";
import Avatar from "../Avatar/avatar";

export default function CommentHeader({
  comment,
  isOriginalPoster,
  isCommentAuthor,
}: {
  comment: Comment | CommentWithReplies;
  isOriginalPoster: boolean;
  isCommentAuthor: boolean;
}) {
  const visible = comment.status === "visible";
  const { user } = comment;
  return (
    <div className="flex items-center gap-2 text-sm">
      <Avatar user={user} link online name bold />
      {isOriginalPoster && null}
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
