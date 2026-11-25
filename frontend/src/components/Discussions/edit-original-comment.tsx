"use client";

import { DiscussionWithComments } from "@/types";
import { H1 } from "../Headings/headings";
import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "../ui/button";
import { AlertDialog, AlertDialogTrigger } from "../ui/alert-dialog";
import EditCommentForm from "../Comments/edit-comment-form";
import EditTitleForm from "./edit-title-form";
import DeleteCommentDialog from "../Comments/delete-comment-dialog";

export default function EditOriginalComment({
  discussion,
}: {
  discussion: DiscussionWithComments;
}) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="space-y-4">
      <EditTitleForm discussion={discussion}>
        <H1 className="mt-0 mb-0 text-3xl" bold variant="serif">
          {discussion.title}
        </H1>
      </EditTitleForm>
      <div>
        {isEditing && (
          <EditCommentForm
            comment={discussion.comments[0]}
            handleCloseAction={() => setIsEditing(false)}
          />
        )}
        {!isEditing && discussion.comments[0].status === "visible" && (
          <p className="whitespace-break-spaces">
            {discussion.comments[0].content}
          </p>
        )}
        {!isEditing && discussion.comments[0].status !== "visible" && (
          <p className="italic text-muted-foreground">
            This comment was deleted
          </p>
        )}
      </div>
      <div className="flex gap-2">
        <span className="inline-flex gap-1 text-xs items-center bg-accent px-2 py-1 rounded-xl">
          <MessageCircle size="20" /> {discussion.comments.length - 1}{" "}
          {discussion.comments.length - 1 > 1 ? "replies" : "reply"}
        </span>
        <Button
          className="text-muted-foreground/75"
          variant="ghost"
          size="sm"
          aria-label="Edit comment"
          onClick={() => setIsEditing(!isEditing)}
        >
          Edit
        </Button>

        <AlertDialog>
          <AlertDialogTrigger
            render={
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground/75"
                aria-label="Delete comment"
              >
                Delete
              </Button>
            }
          />
          <DeleteCommentDialog commentId={discussion.comments[0].id} />
        </AlertDialog>
      </div>
    </div>
  );
}
