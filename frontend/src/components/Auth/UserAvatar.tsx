"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import SignOutButton from "../Auth/button-sign-out";
import { initialsFrom } from "./avatar-initials";
import { User } from "@/types";
import Link from "next/link";
import { SettingsIcon, UserIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

const SQUARE_CORNERS = "rounded-xs";
const SQUARE_CORNERS_ROOT = "rounded-xs after:rounded-xs";

export default function UserAvatar({ user }: { user: User }) {
  const displayName = user.fullName?.trim() || user.name;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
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
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem>
          <p className="truncate">{displayName}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </DropdownMenuItem>
        <Link href="/profile">
          <DropdownMenuItem>
            <UserIcon />
            Profile
          </DropdownMenuItem>
        </Link>
        {user.role == "admin" && (
          <Link href="/admin">
            <DropdownMenuItem>
              <SettingsIcon />
              Admin
            </DropdownMenuItem>
          </Link>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <SignOutButton variant="ghost" />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
