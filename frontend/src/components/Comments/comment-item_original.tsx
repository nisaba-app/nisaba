"use client";

import { CommentWithReplies } from "@/types";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import ReplyForm from "@/components/Comments/reply-form";
import { CircleChevronUp, CirclePlus, Plus } from "lucide-react";
import CommentHeader from "./comment-header";
import { cn } from "cn";
import EditCommentForm from "./edit-comment-form";
import { AlertDialog, AlertDialogTrigger } from "../ui/alert-dialog";
import DeleteCommentDialog from "./delete-comment-dialog";

function TreeLine(props: React.ComponentProps<"div">) {
  return <div className={cn("absolute w-px bg-border", props.className)} />;
}

function TreeHook(props: React.ComponentProps<"div">) {
  return (
    <div className="w-6 h-10 border-b border-l absolute -top-6 -left-6 rounded-bl-3xl" />
  );
}

export default function CommentItem({
  comment,
  currentUserId,
  isLast,
  originalPosterId,
  depth = 0,
}: {
  comment: CommentWithReplies;
  currentUserId: string | undefined;
  isLast: boolean;
  originalPosterId: string | null;
  depth?: number;
}) {
  const [isOpen, setIsOpen] = useState(true);
  const [isReplying, setIsReplying] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const isOriginalPoster = originalPosterId == comment.userId;
  const isCommentAuthor = currentUserId == comment.userId;
  const hasReplies = comment.replies.length > 0;
  //const hidden = depth > 4;
  //const hiddenReplies = depth < 4;

  return (
    <div className="mt-4 relative">
      {comment.parentId && <TreeHook />}
      {comment.parentId && !isLast && (
        <TreeLine className="-top-1 bottom-0 -left-6" />
      )}
      <CommentHeader
        comment={comment}
        isOriginalPoster={isOriginalPoster}
        isCommentAuthor={isCommentAuthor}
      />
      <div className="pl-10 relative">
        {hasReplies && <TreeLine className="top-0 -bottom-2 left-4" />}
        {isEditing ? (
          <EditCommentForm
            comment={comment}
            handleCloseAction={() => setIsEditing(false)}
          />
        ) : (
          <p className="text-sm whitespace-break-spaces">
            {comment.status === "visible" ? comment.content : "Deleted comment"}
          </p>
        )}
      </div>
      <div className="flex items-start gap-2 relative">
        {hasReplies && isOpen && <TreeLine className="top-6 bottom-0 left-4" />}
        <div className="min-w-8 text-muted-foreground/75">
          {hasReplies && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(!isOpen)}
            >
              <CircleChevronUp
                className={`transition-transform ${isOpen ? "rotate-0" : "rotate-180"}`}
              />
            </Button>
          )}
        </div>
        <div className="w-full">
          <div className="text-muted-foreground/75">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsReplying(!isReplying)}
            >
              Reply
            </Button>
            {isCommentAuthor && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  Edit
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger
                    render={
                      <Button variant="ghost" size="sm">
                        Delete
                      </Button>
                    }
                  />
                  <DeleteCommentDialog commentId={comment.id} />
                </AlertDialog>
              </>
            )}
          </div>
          {isReplying && (
            <ReplyForm
              discussionId={comment.discussionId}
              parentId={comment.id}
              replyTo={comment.username}
              handleCloseAction={() => setIsReplying(false)}
            />
          )}
        </div>
      </div>
      <div className="ml-10 relative">
        {isOpen &&
          comment.replies.map((reply, i) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              currentUserId={currentUserId}
              originalPosterId={originalPosterId}
              isLast={i == comment.replies.length - 1}
              depth={depth + 1}
            />
          ))}
      </div>
    </div>
  );
}
