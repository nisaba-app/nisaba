import Avatar from "@/components/Avatar/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { ArrowUpRight, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import type { User } from "@/types";

export type UserResultRowUser = Pick<
  User,
  "id" | "name" | "fullName" | "image"
> &
  Partial<Pick<User, "email" | "role">>;

export interface UserResultRowProps {
  user: UserResultRowUser;
  className?: string;
}

export function getUserLabel(user: UserResultRowUser): string {
  return user.fullName || user.name || user.email || "Unknown";
}

/**
 * Shared identity strip for user search results. The root Item supplies the
 * surface and list-row spacing; consumers own navigation.
 */
export function UserResultRow({ user, className }: UserResultRowProps) {
  return (
    <Item size="sm" className={cn("flex-nowrap gap-3 px-2 py-1.5", className)}>
      {/* Decorative: the visible title already names the row. */}
      <ItemMedia aria-hidden="true">
        <Avatar user={user} size="xl" />
      </ItemMedia>
      <ItemContent className="flex-row items-center gap-2">
        <ItemTitle className="w-auto min-w-0 shrink">
          <span className="truncate">{getUserLabel(user)}</span>
        </ItemTitle>
        {user.role === "admin" ? (
          <Badge variant="admin" className="capitalize">
            <Shield aria-hidden="true" fill="currentColor" />
            {user.role}
          </Badge>
        ) : null}
      </ItemContent>
      <ItemActions className="shrink-0">
        <ArrowUpRight
          className="size-4 text-muted-foreground"
          aria-hidden="true"
        />
      </ItemActions>
    </Item>
  );
}
