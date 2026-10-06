"use client";

import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import SignOutButton from "../Auth/button-sign-out";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { initialsFrom } from "./avatar-initials";
import { User } from "@/types";

const SQUARE_CORNERS = "rounded-xs";
const SQUARE_CORNERS_ROOT = "rounded-xs after:rounded-xs";

export default function UserAvatar({ user }: { user: User }) {
  const displayName = user.fullName?.trim() || user.name;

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
              {user.image ? (
                <AvatarImage
                  src={user.image}
                  alt=""
                  className={SQUARE_CORNERS}
                />
              ) : null}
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
        <SignOutButton/>
      </PopoverContent>
    </Popover>
  );
}
