"use client";

import { authClient } from "@/lib/auth-client";
import { useOnlinePresence } from "../Presence/online-presence";
import { AvatarBadge } from "../ui/avatar";

export default function OnlineBadge({
  id,
}: {
  id?: string | null | undefined;
}) {
  const { data: session } = authClient.useSession();
  const { onlineUserIds } = useOnlinePresence();
  if (!id) return null;
  if (session && session.user.id == id) return null;
  if (onlineUserIds.has(id)) return <AvatarBadge className="bg-constructive" />;
  return null;
}
