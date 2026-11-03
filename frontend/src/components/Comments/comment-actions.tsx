import { CommentWithReplies } from "@/types";
import { Button } from "@/components/ui/button";
import { CircleChevronUp } from "lucide-react";
import { AlertDialog, AlertDialogTrigger } from "../ui/alert-dialog";
import DeleteCommentDialog from "./delete-comment-dialog";
import { CommentState } from "./comment-item";

export default function CommentActions({
  comment,
  isCommentAuthor,
  hasReplies,
  hasHiddenReplies,
  disabled,
  state,
  setState,
}: {
  comment: CommentWithReplies;
  isCommentAuthor: boolean;
  hasReplies: boolean;
  hasHiddenReplies: boolean;
  disabled: boolean;
  state: CommentState;
  setState: (arg: CommentState) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <div className="min-w-8 text-muted-foreground/75">
        {hasReplies && !hasHiddenReplies && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() =>
              setState({ ...state, showReplies: !state.showReplies })
            }
          >
            <CircleChevronUp
              className={`bg-background rounded-full transition-transform ${state.showReplies ? "rotate-0" : "rotate-180"}`}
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
          >
            Reply
          </Button>
          {isCommentAuthor && (
            <>
              <Button
                disabled={disabled}
                variant="ghost"
                size="sm"
                onClick={() =>
                  setState({ ...state, isEditing: !state.isEditing })
                }
              >
                Edit
              </Button>

              <AlertDialog>
                <AlertDialogTrigger
                  render={
                    <Button variant="ghost" size="sm" disabled={disabled}>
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
