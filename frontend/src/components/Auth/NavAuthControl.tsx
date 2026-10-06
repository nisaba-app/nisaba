"use client";

import type { AuthSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import AuthPopover from "../Auth/auth-popover";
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
  if (isPending)
    return (
      <Button size="xl" disabled={true} className="rounded-sm">
        Log in
      </Button>
    );
  return <AuthPopover />;
}
