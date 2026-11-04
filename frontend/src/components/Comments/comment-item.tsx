"use client";

import { CommentWithReplies } from "@/types";
import { useState } from "react";
import ReplyForm from "@/components/Comments/reply-form";
import CommentHeader from "./comment-header";
import EditCommentForm from "./edit-comment-form";
import CommentContent from "./comment-content";
import CommentActions from "./comment-actions";
import CommentLoadMore from "./comment-load-more";
import { TreeHook, TreeLine } from "./comment-tree-lines";
import { cn } from "cn";

export type CommentState = {
  showReplies: boolean;
  isReplying: boolean;
  isEditing: boolean;
  isHover: boolean;
};

const MAX_MOBILE_DEPTH = 2;

export default function CommentItem({
  comment,
  currentUserId,
  originalPosterId,
  depth = 0,
  disabled,
  isParentHover = false,
}: {
  comment: CommentWithReplies;
  currentUserId: string | undefined;
  originalPosterId: string | null;
  depth?: number;
  disabled: boolean;
  isParentHover?: boolean;
}) {
  const [state, setState] = useState<CommentState>({
    showReplies: true,
    isReplying: false,
    isEditing: false,
    isHover: false,
  });
  const isOriginalPoster = originalPosterId == comment.userId;
  const isCommentAuthor = currentUserId == comment.userId;
  const hasReplies = comment.replies.length > 0;
  const isHidden = depth > MAX_MOBILE_DEPTH;
  const hasHiddenReplies = hasReplies && depth == MAX_MOBILE_DEPTH;

  return (
    <div className={cn("mt-4 relative", { "hidden sm:block": isHidden })}>
      {depth > 0 && (
        <TreeLine
          className={cn(
            "-top-1 bottom-0 -left-1 sm:-left-6 [:last-child>&]:hidden",
            {
              "bg-ring": isParentHover,
            },
          )}
        />
      )}
      <div className="relative">
        {depth > 0 && (
          <TreeHook
            className={cn("-top-6 -left-1 sm:-left-6", {
              "border-ring": isParentHover,
            })}
          />
        )}
        {hasReplies && (
          <TreeLine
            className={cn("top-1 bottom-0 left-4", {
              "bg-ring": state.isHover,
            })}
          />
        )}
        <CommentHeader
          comment={comment}
          isOriginalPoster={isOriginalPoster}
          isCommentAuthor={isCommentAuthor}
        />
      </div>
      <div className="relative">
        {hasReplies && (
          <TreeLine
            className={cn("top-0 bottom-0 left-4", {
              "bg-ring": state.isHover,
            })}
          />
        )}
        <CommentContent comment={comment} isEditing={state.isEditing}>
          <EditCommentForm
            comment={comment}
            handleCloseAction={() => setState({ ...state, isEditing: false })}
          />
        </CommentContent>
      </div>
      <div className="relative">
        {hasReplies && (
          <TreeLine
            className={cn(
              "top-0 left-4",
              state.showReplies ? "bottom-0" : "bottom-1/2",
              { "bg-ring": state.isHover },
            )}
          />
        )}
        <CommentActions
          comment={comment}
          hasReplies={hasReplies}
          hasHiddenReplies={hasHiddenReplies}
          isCommentAuthor={isCommentAuthor}
          disabled={disabled}
          state={state}
          setState={setState}
        />
      </div>
      {state.isReplying && (
        <div className="pl-10 relative">
          {hasReplies && state.showReplies && (
            <TreeLine
              className={cn("-top-4 left-4 bottom-0", {
                "bg-ring": state.isHover,
              })}
            />
          )}
          <ReplyForm
            discussionId={comment.discussionId}
            parentId={comment.id}
            replyTo={comment.user.name}
            handleCloseAction={() => setState({ ...state, isReplying: false })}
          />
        </div>
      )}
      {hasHiddenReplies && (
        <div className="relative sm:hidden">
          <TreeLine className="top-0 bottom-1/2 left-4" />
          <CommentLoadMore comment={comment} />
        </div>
      )}
      <div className="ml-5 sm:ml-10">
        {state.showReplies &&
          comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              currentUserId={currentUserId}
              originalPosterId={originalPosterId}
              depth={depth + 1}
              disabled={disabled}
              isParentHover={state.isHover}
            />
          ))}
      </div>
    </div>
  );
}
