"use client";

import { Badge } from "@/components/ui/badge";
import { useOnlinePresence } from "./online-presence";

export default function OnlineStatus({ userId }: { userId: string }) {
  const { onlineUserIds } = useOnlinePresence();
  const online = onlineUserIds.has(userId);

  return (
    <Badge variant={online ? "constructive" : "secondary"} size="md">
      <span aria-hidden="true" className="size-2 rounded-full bg-current" />
      {online ? "Online" : "Offline"}
    </Badge>
  );
}
