"use client";
import { Button } from "@/components/ui/button";

export default function FollowButton({
  following,
  pending,
  onToggle,
}: {
  following: boolean;
  pending: boolean;
  onToggle: () => void;
}) {
  return (
    <Button
      variant={following ? "default" : "secondary"}
      disabled={pending}
      onClick={onToggle}
      aria-pressed={following}
    >
      {following ? "Unfollow" : "Follow"}
    </Button>
  );
}
