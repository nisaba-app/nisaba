import { Button } from "@/components/ui/button";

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
    <div className="flex gap-4 text-sm flex-col md:flex-row">
      <span>
        <Button onClick={() => onOpen("followers")}>
          <strong className="tabular-nums">{followers}</strong> followers
        </Button>
      </span>
      <span>
        <Button onClick={() => onOpen("following")}>
          <strong className="tabular-nums">{following}</strong> following
        </Button>
      </span>
    </div>
  );
}
