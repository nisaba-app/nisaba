"use client";

import { useOnlinePresence } from "../Presence/OnlinePresence";
import { AvatarBadge } from "../ui/avatar";

export default function OnlineBadge({
  id,
}: {
  id?: string | null | undefined;
}) {
  if (!id) return null;
  const { onlineUserIds } = useOnlinePresence();
  if (onlineUserIds.has(id)) return <AvatarBadge className="bg-green-600" />;
  return null;
}
