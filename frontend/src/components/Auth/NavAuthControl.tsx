"use client";

import AuthPopover from "../Auth/auth-popover";
import UserAvatar from "./UserAvatar";
import { authClient } from "@/lib/auth-client";

export default function NavAuthControl() {
  const { data: session, error, isPending } = authClient.useSession();
  if (error) return <div>Error</div>;
  if (session) return <UserAvatar user={session.user} />;
  return <AuthPopover isPending={isPending} />;
}
