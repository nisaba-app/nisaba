"use client";

import { useOnlinePresence } from "../Presence/OnlinePresence";
import { AvatarBadge } from "../ui/avatar";

export default function OnlineBadge({
  id,
}: {
  id?: string | null | undefined;
}) {
  const { onlineUserIds } = useOnlinePresence();
  if (!id) return null;
  if (onlineUserIds.has(id)) return <AvatarBadge className="bg-green-600" />;
  return null;
}
