"use client";

import type { AuthSession } from "@/lib/auth-client";
import AuthPopover from "./AuthPopover";
import UserAvatar from "./UserAvatar";

export type NavAuthControlProps = {
  session: AuthSession | null;
  isPending: boolean;
};

export default function NavAuthControl({
  session,
  isPending,
}: NavAuthControlProps) {
  if (session) return <UserAvatar user={session.user} />;
  if (isPending) return null;
  return <AuthPopover />;
}
