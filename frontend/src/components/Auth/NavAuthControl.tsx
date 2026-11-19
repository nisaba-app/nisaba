"use client";

import AuthPopover from "../Auth/auth-popover";
import { toast } from "../ui/toast";
import UserAvatar from "./UserAvatar";
import { authClient } from "@/lib/auth-client";

export default function NavAuthControl() {
  const { data: session, error, isPending } = authClient.useSession();
  if (error)
    toast.add({
      type: "error",
      title: error.statusText,
      description: error.message,
    });
  if (session) return <UserAvatar user={session.user} />;
  return <AuthPopover isPending={isPending} />;
}
