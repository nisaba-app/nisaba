"use client";

import { useState } from "react";
import ReplyForm from "./reply-form";

export default function ReplyRootForm({
  discussionId,
  disabled,
}: {
  discussionId: number | string;
  disabled: boolean;
}) {
  const [showTextarea, setShowTextarea] = useState(false);

  if (showTextarea)
    return (
      <ReplyForm
        discussionId={discussionId}
        handleCloseAction={() => setShowTextarea(false)}
      />
    );

  return (
    <div
      onClick={() => setShowTextarea(!showTextarea)}
      className={`w-full my-4 px-3.5 py-3 rounded-xl border hover:border-ring/50 hover:bg-muted ${disabled ? "pointer-events-none" : ""}`}
    >
      <label className="block text-sm text-muted-foreground">
        {disabled
          ? "Sign in to join the conversation"
          : "Join the conversation"}
      </label>
    </div>
  );
}
