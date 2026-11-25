import { CommentWithReplies } from "@/types";
import { Button } from "@/components/ui/button";
import { CircleChevronUp } from "lucide-react";
import { AlertDialog, AlertDialogTrigger } from "../ui/alert-dialog";
import DeleteCommentDialog from "./delete-comment-dialog";
import { CommentState } from "./comment-item";
import { cn } from "cn";
import { authClient } from "@/lib/auth-client";

export default function CommentActions({
  comment,
  isCommentAuthor,
  hasReplies,
  hasHiddenReplies,
  hasHiddenRepliesMobile,
  disabled,
  state,
  setState,
}: {
  comment: CommentWithReplies;
  isCommentAuthor: boolean;
  hasReplies: boolean;
  hasHiddenReplies: boolean;
  hasHiddenRepliesMobile: boolean;
  disabled: boolean;
  state: CommentState;
  setState: (arg: CommentState) => void;
}) {
  const { data } = authClient.useSession();
  const user = data?.user;
  return (
    <div className="flex items-center gap-2">
      <div
        className="min-w-8 min-h-8 text-muted-foreground/75"
        onMouseEnter={() => setState({ ...state, isHover: true })}
        onMouseLeave={() => setState({ ...state, isHover: false })}
        onFocus={() => setState({ ...state, isHover: true })}
        onBlur={() => setState({ ...state, isHover: false })}
      >
        {hasReplies && (
          <Button
            className={cn(
              hasHiddenRepliesMobile && "hidden sm:inline-flex",
              hasHiddenReplies && "hidden",
            )}
            variant="ghost"
            size="icon"
            onClick={() =>
              setState({ ...state, showReplies: !state.showReplies })
            }
            aria-label="Show replies"
          >
            <CircleChevronUp
              className={cn(
                "bg-background rounded-full transition-transform",
                state.showReplies ? "rotate-0" : "rotate-180",
              )}
            />
          </Button>
        )}
      </div>
      <div className="w-full">
        <div className="text-muted-foreground/75">
          <Button
            disabled={disabled}
            variant="ghost"
            size="sm"
            onClick={() =>
              setState({ ...state, isReplying: !state.isReplying })
            }
            aria-label="Reply"
          >
            Reply
          </Button>
          {((comment.status === "visible" && isCommentAuthor) ||
            user?.role === "admin") && (
            <>
              <Button
                disabled={disabled}
                variant="ghost"
                size="sm"
                onClick={() =>
                  setState({ ...state, isEditing: !state.isEditing })
                }
                aria-label="Edit reply"
              >
                Edit
              </Button>

              <AlertDialog>
                <AlertDialogTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={disabled}
                      aria-label="Delete reply"
                    >
                      Delete
                    </Button>
                  }
                />
                <DeleteCommentDialog commentId={comment.id} />
              </AlertDialog>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
