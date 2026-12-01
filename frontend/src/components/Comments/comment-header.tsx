import { Comment, CommentWithReplies } from "@/types";
import DateWithTooltip from "../Date/date";
import Avatar from "../Avatar/avatar";
import OriginalPoster from "./original-poster";

export default function CommentHeader({
  comment,
  isOriginalPoster,
}: {
  comment: Comment | CommentWithReplies;
  isOriginalPoster?: boolean;
}) {
  const visible = comment.status === "visible";
  const { user } = comment;
  return (
    <div className="flex items-center gap-2 text-sm">
      <Avatar user={user} link online name />
      {isOriginalPoster && <OriginalPoster />}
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
