import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { UserRoundCheck, Users, type LucideIcon } from "lucide-react";
import { FollowUser } from "@/types";

const MAX_AVATARS = 3;

function initialsFrom(user: FollowUser) {
  const source = user.fullName?.trim() || user.name.trim();
  return (
    source
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "?"
  );
}

function Stat({
  count,
  singular,
  plural,
  users,
  icon: Icon,
  onOpen,
}: {
  count: number;
  singular: string;
  plural: string;
  users: FollowUser[];
  icon: LucideIcon;
  onOpen: () => void;
}) {
  const label = count === 1 ? singular : plural;

  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-auto justify-start bg-primary/5 px-3 py-2 text-muted-foreground hover:bg-muted"
      onClick={onOpen}
      aria-label={`${count} ${label} — view ${label}`}
    >
      <span className="flex h-6 items-center gap-1.5">
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        {users.length > 0 && (
          <span
            aria-hidden="true"
            className="flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background"
          >
            {users.slice(0, MAX_AVATARS).map((user) => (
              <Avatar
                key={user.id}
                size="sm"
                className="rounded-sm after:rounded-sm"
              >
                <AvatarImage
                  src={user.image ?? undefined}
                  alt=""
                  className="rounded-sm"
                />
                <AvatarFallback className="rounded-sm text-[10px]">
                  {initialsFrom(user)}
                </AvatarFallback>
              </Avatar>
            ))}
          </span>
        )}
        <strong className="font-semibold tabular-nums text-foreground">
          {count}
        </strong>
        <span>{label}</span>
      </span>
    </Button>
  );
}

export default function FollowStats({
  followers,
  following,
  followerUsers,
  followingUsers,
  onOpen,
}: {
  followers: number;
  following: number;
  followerUsers: FollowUser[];
  followingUsers: FollowUser[];
  onOpen: (kind: "followers" | "following") => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm sm:justify-start">
      <Stat
        count={followers}
        singular="follower"
        plural="followers"
        users={followerUsers}
        icon={Users}
        onOpen={() => onOpen("followers")}
      />
      <Stat
        count={following}
        singular="following"
        plural="following"
        users={followingUsers}
        icon={UserRoundCheck}
        onOpen={() => onOpen("following")}
      />
    </div>
  );
}
