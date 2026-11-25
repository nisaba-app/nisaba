"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useOnlinePresence } from "./OnlinePresence";

export default function OnlineStatus({ userId }: { userId: string }) {
  const { onlineUserIds } = useOnlinePresence();
  const online = onlineUserIds.has(userId);

  return (
    <Badge
      variant={online ? "constructive" : "secondary"}
      className={cn(
        "h-6 gap-1.5",
        online
          ? "bg-constructive text-background"
          : "bg-muted text-muted-foreground",
      )}
    >
      <span aria-hidden="true" className="size-2 rounded-full bg-current" />
      {online ? "Online" : "Offline"}
    </Badge>
  );
}
