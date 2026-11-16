import { Comment, CommentWithReplies, Discussion } from "@/types";
import DateWithTooltip from "../Date/date";
import Avatar from "../Avatar/avatar";

function getMostRecentDate(
  date1: Date | string | null,
  date2: Date | string | null,
) {
  if (!date1 && !date2) return;
  if (!date1) return date2;
  if (!date2) return date1;
  if (new Date(date1).getTime() > new Date(date2).getTime()) return date1;
  return date2;
}

export default function DiscussionHeader({
  discussion,
  comment,
}: {
  discussion: Discussion;
  comment: Comment | CommentWithReplies;
}) {
  const visible = comment.status === "visible";
  const { user } = comment;
  return (
    <div className="flex items-center gap-2">
      <Avatar user={user} link />
      <p className="text-sm">
        <span className={"font-bold py-1"}>{user?.name ?? "Unknown user"}</span>
        <span> • </span>
        <DateWithTooltip date={comment?.createdAt} relative />
        {(discussion?.updatedAt || comment?.updatedAt) && (
          <>
            <span className="text-xs">{" • "}</span>
            <span className="text-xs italic">
              {visible ? "Edited" : "Deleted"}{" "}
              <DateWithTooltip
                date={getMostRecentDate(
                  discussion?.updatedAt,
                  comment?.updatedAt,
                )}
                relative
              />
            </span>
          </>
        )}
      </p>
    </div>
  );
}
