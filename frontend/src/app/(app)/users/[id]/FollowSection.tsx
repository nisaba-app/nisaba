"use client";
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
export default function FollowSection({
  userId,
  isSelf,
  initialFollowing,
  initialFollowers,
  followingCount,
}: {
  userId: string;
  isSelf: boolean;
  initialFollowing: boolean;
  initialFollowers: number;
  followingCount: number;
}) {
  const { data: session, isPending } = authClient.useSession();
  const [following, setFollowing] = useState(initialFollowing);
  const [followers, setFollowers] = useState(initialFollowers);
  const [pending, setPending] = useState(false);
  const [openList, setOpenList] = useState<"followers" | "following" | null>(
    null,
  );
  const [users, setUsers] = useState<FollowUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    setPending(true);

    const { data, error } = next
      ? await addFollower(userId)
      : await deletFollower(userId);

    setPending(false);

    if (error) {
      setFollowing(!next);
      setFollowers((n) => n + (next ? -1 : 1));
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
    setUsers([]);
    const { data, error } =
      kind === "followers"
        ? await listFollowers(userId)
        : await listFollowing(userId);
    const requestedKind = kind;
    if (requestedKind !== kind) return;
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setUsers(data ?? []);
  }

  console.log({ initialFollowers, followers, session });
  return (
    <div className="flex flex-col items-center gap-3">
      <FollowStats
        followers={followers}
        following={followingCount}
        onOpen={onOpen}
      />
      {!isSelf && session?.user && (
        <FollowButton
          following={following}
          pending={pending || isPending}
          onToggle={toggle}
        />
      )}
      <FollowListDialog
        open={openList !== null}
        onOpenChange={(value) => !value && setOpenList(null)}
        title={openList === "followers" ? "Followers" : "Following"}
        users={users}
        loading={loading}
        error={error}
      />
    </div>
  );
}
