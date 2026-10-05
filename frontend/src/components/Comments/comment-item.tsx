"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import CreateCommentForm from "@/app/(app)/discussions/[discussionId]/create-comment-form";
import type { Comment } from "@/types";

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
  className,
  deleted,
}: {
  comment: Comment;
  discussionId: string;
  className: string;
  deleted: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={className}>
      <Card className="w-full sm:max-w-md">
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {comment.username ?? "Usuario eliminado"} - {formatDate(comment.createdAt)}</p>
        </CardContent>
        <CardContent>
          <p>{deleted ? "Deleted comment" : comment.content}</p>
        </CardContent>
        {!deleted && (<CardFooter>
          <Button variant="ghost" size="sm" onClick={() => setOpen((o) => !o)}>
            {open ? "Cancel" : "Reply"}
          </Button>
        </CardFooter>)}        
      </Card>
      {open && (
        <CreateCommentForm discussionId={discussionId} parentId={comment.id} onSuccess={() => setOpen(false)}/>
      )}
    </div>
  );
}
