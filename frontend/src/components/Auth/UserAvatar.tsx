"use client";

import * as React from "react";
import { LoaderCircle, LogOut } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { authClient } from "@/lib/auth-client";
import { initialsFrom, type AvatarUser } from "./avatar-initials";

export type { AvatarUser };

// The shared `ui/avatar` primitive ships circular avatars, so square corners are
// opted into per call site instead of baked into the primitive (ui/button stays
// circular too, hence the same constant on the trigger). Both strings are
// literals so Tailwind's scanner sees them. `cn` drops the primitive's
// `rounded-full`, so these win without a specificity fight.
const SQUARE_CORNERS = "rounded-xs";
const SQUARE_CORNERS_ROOT = "rounded-xs after:rounded-xs";

export default function UserAvatar({ user }: { user: AvatarUser }) {
  const [isSigningOut, setIsSigningOut] = React.useState(false);
  const displayName = user.fullName?.trim() || user.name;

  async function onSignOut() {
    setIsSigningOut(true);
    const { error } = await authClient.signOut();
    if (error) {
      console.error("Sign out failed:", error.message);
      setIsSigningOut(false);
    }
  }

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xl"
            className={SQUARE_CORNERS}
            aria-label={`Open account menu for ${displayName}`}
          >
            <Avatar size="lg" className={SQUARE_CORNERS_ROOT}>
              {user.image ? <AvatarImage src={user.image} alt="" className={SQUARE_CORNERS} /> : null}
              <AvatarFallback className={SQUARE_CORNERS}>
                <span aria-hidden="true">{initialsFrom(user)}</span>
                <span className="sr-only">{displayName}</span>
              </AvatarFallback>
            </Avatar>
          </Button>
        }
      />
      <PopoverContent align="end" className="w-56">
        <PopoverHeader>
          <PopoverTitle className="truncate">{displayName}</PopoverTitle>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </PopoverHeader>
        <Button
          variant="outline"
          className="w-full justify-start"
          onClick={onSignOut}
          disabled={isSigningOut}
        >
          {isSigningOut ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <LogOut className="size-4" />
          )}
          {isSigningOut ? "Signing out…" : "Sign out"}
        </Button>
      </PopoverContent>
    </Popover>
  );
}
