"use client";

import { CommentWithReplies } from "@/types";
import { Suspense, useState } from "react";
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
const MAX_DEPTH = 6;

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
  const isHidden = depth > MAX_DEPTH;
  const isHiddenMobile = depth > MAX_MOBILE_DEPTH;
  const hasHiddenReplies = hasReplies && depth == MAX_DEPTH;
  const hasHiddenRepliesMobile = hasReplies && depth == MAX_MOBILE_DEPTH;

  return (
    <div
      className={cn(
        "mt-4 relative",
        isHiddenMobile && "hidden sm:block",
        isHidden && "hidden sm:hidden",
      )}
    >
      {depth > 0 && (
        <TreeLine
          className={cn(
            "-top-1 bottom-0 -left-1 sm:-left-6 [:last-child>&]:hidden",
            isParentHover && "bg-ring",
          )}
        />
      )}
      <div className="relative">
        {depth > 0 && (
          <TreeHook
            className={cn(
              "-top-6 -left-1 sm:-left-6",
              isParentHover && "border-ring",
            )}
          />
        )}
        {hasReplies && (
          <TreeLine
            className={cn("top-1 bottom-0 left-4", state.isHover && "bg-ring")}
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
            className={cn("top-0 bottom-0 left-4", state.isHover && "bg-ring")}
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
              state.isHover && "bg-ring",
            )}
          />
        )}
        <CommentActions
          comment={comment}
          hasReplies={hasReplies}
          hasHiddenReplies={hasHiddenReplies}
          hasHiddenRepliesMobile={hasHiddenRepliesMobile}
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
              className={cn(
                "-top-4 left-4 bottom-0",
                state.isHover && "bg-ring",
              )}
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
      <div
        className={cn(
          "hidden",
          hasHiddenRepliesMobile && "block relative sm:hidden",
          hasHiddenReplies && "block relative",
        )}
      >
        <TreeLine className="top-0 bottom-1/2 left-4" />
        <Suspense>
          <CommentLoadMore comment={comment} />
        </Suspense>
      </div>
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
