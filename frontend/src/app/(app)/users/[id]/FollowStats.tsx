import { Button } from "@/components/ui/button";
import { UserPlus, Users } from "lucide-react";

export default function FollowStats({
  followers,
  following,
  onOpen,
}: {
  followers: number;
  following: number;
  onOpen: (kind: "followers" | "following") => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
      <Button
        variant="link"
        size="sm"
        className="h-auto gap-1 p-0 text-muted-foreground"
        onClick={() => onOpen("followers")}
      >
        <Users />
        <strong className="tabular-nums text-foreground">
          {followers}
        </strong>{" "}
        followers
      </Button>
      <Button
        variant="link"
        size="sm"
        className="h-auto gap-1 p-0 text-muted-foreground"
        onClick={() => onOpen("following")}
      >
        <UserPlus />
        <strong className="tabular-nums text-foreground">
          {following}
        </strong>{" "}
        following
      </Button>
    </div>
  );
}
