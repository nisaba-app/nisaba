"use client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function FollowButton({
  following,
  pending,
  onToggle,
  className,
}: {
  following: boolean;
  pending: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <Button
      variant={following ? "outline" : "default"}
      disabled={pending}
      onClick={onToggle}
      aria-pressed={following}
      className={cn("w-full sm:w-auto", className)}
    >
      {following ? "Following" : "Follow"}
    </Button>
  );
}
