"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import CreateCommentForm from "@/app/(app)/discussions/[discussionId]/create-comment-form";
import type { Comment } from "@ft/shared";

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
  }).format(new Date(iso));
}

export default function CommentItem({
  comment,
  discussionId,
  replyCount,
  collapsed,
  onToggle,
}: {
  comment: Comment;
  discussionId: string;
  replyCount: number;
  collapsed: boolean;
  onToggle: () => void;
}) {
  const [open, setOpen] = useState(false);
  const replyLabel = replyCount === 1 ? "reply" : "replies";

  return (
    <div>
      <Card className="w-full sm:max-w-md">
        <CardContent>
          <p>
            {comment.username ?? "Unknown user"} -{" "}
            {formatDate(comment.createdAt)}
          </p>
        </CardContent>

        <CardContent>
          <p>
            {comment.status === "visible" ? comment.content : "Deleted comment"}
          </p>
        </CardContent>

        {comment.status === "visible" && (
          <CardFooter>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? "Cancel" : "Reply"}
            </Button>

            {replyCount > 0 && (
              <Button variant="ghost" size="sm" onClick={onToggle}>
                {collapsed
                  ? `Show ${replyCount} ${replyLabel}`
                  : `Hide ${replyLabel}`}
              </Button>
            )}
          </CardFooter>
        )}
      </Card>

      {open && (
        <CreateCommentForm
          discussionId={discussionId}
          parentId={comment.id}
          onSuccess={() => setOpen(false)}
        />
      )}
    </div>
  );
}
