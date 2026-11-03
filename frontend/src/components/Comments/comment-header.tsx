import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Comment, CommentWithReplies } from "@/types";
import { cn } from "cn";
import { Ghost } from "lucide-react";
import DateWithTooltip from "../Date/date";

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
  return (
    <div className="flex items-center gap-2">
      <Avatar>
        {visible && <AvatarImage src={comment.image || undefined} />}
        <AvatarFallback>
          {visible ? (
            comment.username[0].toUpperCase()
          ) : (
            <span className="text-muted-foreground/70">
              <Ghost />
            </span>
          )}
        </AvatarFallback>
      </Avatar>
      <p className="text-sm">
        <span
          className={cn("font-bold py-1", {
            "px-2 border border-amber-500 rounded-2xl": isOriginalPoster,
            "px-2 border border-fuchsia-500 rounded-2xl": isCommentAuthor,
          })}
        >
          {comment?.username ?? "Unknown user"}
        </span>
        {isOriginalPoster && <Badge className="bg-amber-500 ml-1">OP</Badge>}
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
      </p>
    </div>
  );
}
