"use client";

import type { Session } from "@/types";
import { Button } from "@/components/ui/button";
import AuthPopover from "../Auth/auth-popover";
import UserAvatar from "./UserAvatar";
import { useRef } from "react";

export type NavAuthControlProps = {
  session: Session | null;
  isPending: boolean;
};

export default function NavAuthControl({
  session,
  isPending,
}: NavAuthControlProps) {
  const hasLoadedOnce = useRef(false);
  if(!isPending) hasLoadedOnce.current = true;
  if (session) return <UserAvatar user={session.user} />;
  if (isPending && !hasLoadedOnce.current)
    return (
      <Button size="xl" disabled={true} className="rounded-sm">
        Log in
      </Button>
    );
  return <AuthPopover />;
}
