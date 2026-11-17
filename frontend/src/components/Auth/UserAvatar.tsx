"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { initialsFrom } from "./avatar-initials";
import { User } from "@/types";
import Link from "next/link";
import {
  LoaderCircle,
  LogOut,
  SettingsIcon,
  ShieldUser,
  UserIcon,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { useSignOut } from "@/lib/hooks/use-signout";

const SQUARE_CORNERS = "rounded-xs";
const SQUARE_CORNERS_ROOT = "rounded-xs after:rounded-xs";

export default function UserAvatar({ user }: { user: User }) {
  const displayName = user.fullName?.trim() || user.name;
  const { handleSignOut, isSigningOut } = useSignOut();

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
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <p className="truncate">{displayName}</p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          </DropdownMenuLabel>
          <Link href={`/users/${user.id}`}>
            <DropdownMenuItem>
              <UserIcon />
              Public profile
            </DropdownMenuItem>
          </Link>
          <Link href="/account">
            <DropdownMenuItem>
              <SettingsIcon />
              Account
            </DropdownMenuItem>
          </Link>
          {user.role == "admin" && (
            <Link href="/admin">
              <DropdownMenuItem>
                <ShieldUser />
                Admin
              </DropdownMenuItem>
            </Link>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={handleSignOut}
            closeOnClick={false}
            disabled={isSigningOut}
          >
            {isSigningOut ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <LogOut className="size-4" />
            )}
            {isSigningOut ? "Signing out…" : "Sign out"}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
