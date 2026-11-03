import { CommentWithReplies } from "@/types";

export default function CommentContent({
  comment,
  isEditing,
  children,
}: {
  comment: CommentWithReplies;
  isEditing: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="pl-10">
      {isEditing ? (
        children
      ) : (
        <p className="text-sm whitespace-break-spaces px-2.5 py-2 border border-transparent">
          {comment.status === "visible" ? (
            comment.content
          ) : (
            <span className="italic text-muted-foreground">
              This comment was deleted.
            </span>
          )}
        </p>
      )}
    </div>
  );
}
