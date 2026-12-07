"use client";

import { useEffect } from "react";
import AuthPopover from "../Auth/auth-popover";
import { toast } from "../ui/toast";
import UserAvatar from "./user-avatar";
import { authClient } from "@/lib/auth-client";

const SESSION_ERROR_TOAST_ID = "session-error";

export default function NavAuthControl() {
  const { data: session, error, isPending } = authClient.useSession();

  useEffect(() => {
    if (!error) return;

    toast.add({
      id: SESSION_ERROR_TOAST_ID,
      type: "error",
      title: error.statusText,
      description: error.message,
    });
  }, [error]);

  if (session) return <UserAvatar user={session.user} />;
  return <AuthPopover isPending={isPending} />;
}
