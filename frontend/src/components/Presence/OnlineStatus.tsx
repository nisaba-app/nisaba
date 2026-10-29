"use client";

import { useOnlinePresence } from "./OnlinePresence";

export default function OnlineStatus({ userId }: { userId: string }) {
  const { onlineUserIds } = useOnlinePresence();
  const online = onlineUserIds.has(userId);

  return (
    <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
      <span
        aria-hidden="true"
        className={`size-2 rounded-full ${online ? "bg-green-500" : "bg-muted-foreground/40"}`}
      />
      {online ? "En línea" : "Desconectado"}
    </span>
  );
}
