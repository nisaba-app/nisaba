"use client";

import { useState } from "react";
import ReplyForm from "./reply-form";
import AuthDialog from "../Auth/auth-dialog";
import { authClient } from "@/lib/auth-client";

export default function ReplyRootForm({
  discussionId,
  disabled,
}: {
  discussionId: number | string;
  disabled: boolean;
}) {
  const [showTextarea, setShowTextarea] = useState(false);
  const { data } = authClient.useSession();

  if (showTextarea)
    return (
      <ReplyForm
        discussionId={discussionId}
        handleCloseAction={() => setShowTextarea(false)}
      />
    );

  return (
    <div
      className={`w-full my-4 rounded-xl border hover:border-ring/50 hover:bg-muted text-sm text-muted-foreground`}
    >
      {data?.session ? (
        <button
          className="w-full block px-3.5 py-3 rounded-xl text-left"
          onClick={() => setShowTextarea(!showTextarea)}
        >
          Join the conversation
        </button>
      ) : (
        <AuthDialog
          trigger={
            <button className="w-full block px-3.5 py-3 rounded-xl text-left">
              Join the conversation [AuthDialog]
            </button>
            // onSuccess={() => setShowTextarea(true)}
          }
        />
      )}
    </div>
  );
}
