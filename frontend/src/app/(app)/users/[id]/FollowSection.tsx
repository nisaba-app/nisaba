"use client";
import AuthDialog from "@/components/Auth/auth-dialog";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import {
  addFollower,
  deletFollower,
  listFollowers,
  listFollowing,
} from "@/lib/fetch/followers";
import { useState } from "react";
import FollowStats from "./FollowStats";
import FollowButton from "./FollowButton";
import { FollowUser } from "@/types";
import FollowListDialog from "./FollowListDialog";

function withViewer(
  users: FollowUser[],
  viewer: FollowUser | null,
  include: boolean,
) {
  if (!viewer) return users;
  if (!include) return users.filter((user) => user.id !== viewer.id);
  return users.some((user) => user.id === viewer.id)
    ? users
    : [viewer, ...users];
}

export default function FollowSection({
  userId,
  isSelf,
  initialFollowing,
  initialFollowers,
  initialFollowerUsers,
  initialFollowingUsers,
  followingCount,
  actions,
}: {
  userId: string;
  isSelf: boolean;
  initialFollowing: boolean;
  initialFollowers: number;
  initialFollowerUsers: FollowUser[];
  initialFollowingUsers: FollowUser[];
  followingCount: number;
  actions?: React.ReactNode;
}) {
  const { data: session, isPending } = authClient.useSession();
  const [following, setFollowing] = useState(initialFollowing);
  const [followers, setFollowers] = useState(initialFollowers);
  const [followerUsers, setFollowerUsers] = useState(initialFollowerUsers);
  const [followingUsers, setFollowingUsers] = useState(initialFollowingUsers);
  const [pending, setPending] = useState(false);
  const [openList, setOpenList] = useState<"followers" | "following" | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const viewer: FollowUser | null = session?.user
    ? {
        id: session.user.id,
        name: session.user.name,
        fullName: session.user.fullName ?? session.user.name,
        image: session.user.image ?? null,
      }
    : null;

  async function toggle() {
    if (pending || isPending) return;

    if (!session?.user) {
      toast.add({
        type: "warning",
        title: "Log in required",
        description: "You need to be logged in to follow a user",
      });
      return;
    }
    const next = !following;
    setFollowing(next);
    setFollowers((n) => n + (next ? 1 : -1));
    setFollowerUsers((users) => withViewer(users, viewer, next));
    setPending(true);

    const { data, error } = next
      ? await addFollower(userId)
      : await deletFollower(userId);

    setPending(false);

    if (error) {
      setFollowing(!next);
      setFollowers((n) => n + (next ? -1 : 1));
      setFollowerUsers((users) => withViewer(users, viewer, !next));
      toast.add({
        type: "error",
        title: "Could not update follow",
        description: error.message,
      });
      return;
    }
    if (data) setFollowers(data.followersCount);
  }

  async function onOpen(kind: "followers" | "following") {
    setOpenList(kind);
    setLoading(true);
    setError(null);
    const { data, error } =
      kind === "followers"
        ? await listFollowers(userId)
        : await listFollowing(userId);
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    if (kind === "followers") setFollowerUsers(data ?? []);
    else setFollowingUsers(data ?? []);
  }

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
      <FollowStats
        followers={followers}
        following={followingCount}
        followerUsers={followerUsers}
        followingUsers={followingUsers}
        onOpen={onOpen}
      />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {!isSelf &&
          (session?.user ? (
            <FollowButton
              following={following}
              pending={pending || isPending}
              onToggle={toggle}
              className="h-11 w-full sm:h-9 sm:w-auto"
            />
          ) : !isPending ? (
            <AuthDialog
              trigger={
                <Button className="h-11 w-full sm:h-9 sm:w-auto">
                  Follow
                </Button>
              }
              onSubmitSuccessful={() => {}}
            />
          ) : null)}
        {actions}
      </div>
      <FollowListDialog
        open={openList !== null}
        onOpenChange={(value) => !value && setOpenList(null)}
        title={openList === "followers" ? "Followers" : "Following"}
        users={openList === "followers" ? followerUsers : followingUsers}
        loading={loading}
        error={error}
      />
    </div>
  );
}
