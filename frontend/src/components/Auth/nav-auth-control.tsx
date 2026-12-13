"use client";

import { useEffect, useState } from "react";
import AuthPopover from "../Auth/auth-popover";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "../ui/toast";
import UserAvatar from "./user-avatar";
import { authClient } from "@/lib/auth-client";
import { User } from "lucide-react";
import { cn } from "cn";

const SESSION_ERROR_TOAST_ID = "session-error";

export default function NavAuthControl() {
  const { data: session, error, isPending } = authClient.useSession();
  const [authOpen, setAuthOpen] = useState(false);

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
  return (
    <AuthPopover
      open={authOpen}
      onOpenChange={setAuthOpen}
      onSubmitSuccessful={() => setAuthOpen(false)}
      trigger={
        <Button
          disabled={isPending}
          size="icon-xl"
          className={cn(
            "rounded-sm",
            !isPending &&
              "desktop:w-auto desktop:px-4 desktop:gap-2 desktop:text-base",
          )}
          aria-label="Log in"
        >
          {isPending ? (
            <Spinner className="size-6" />
          ) : (
            <>
              <User className="size-4 desktop:hidden" />
              <span className="hidden desktop:inline">Log in</span>
            </>
          )}
        </Button>
      }
    />
  );
}
