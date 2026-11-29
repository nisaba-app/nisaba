"use client";

import SignOutButton from "@/components/Auth/button-sign-out";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableRow, TableCell } from "@/components/ui/table";
import { authClient } from "@/lib/auth-client";
import { Session } from "@/types";
import { userAgentFromString } from "next/server";
import { useRouter } from "next/navigation";

function parseUserAgent(userAgent: string | null | undefined): string {
  if (!userAgent) return "Unknown";
  const ua = userAgentFromString(userAgent);
  if (!ua) return "Unknown";
  if (ua.isBot) return "Bot";
  return `${ua?.browser?.name || "Unknown browser"} (${ua?.os?.name || "Unknown OS"})`;
}

export default function SessionRow({
  session,
  current = false,
}: {
  session: Session["session"];
  current: boolean;
}) {
  const router = useRouter();
  const device = parseUserAgent(session.userAgent);

  async function handleTerminateSession(token: string) {
    await authClient.revokeSession({ token });
    router.refresh();
  }

  return (
    <TableRow>
      <TableCell>
        <span>{device}</span> {current && <Badge>Current</Badge>}
      </TableCell>
      <TableCell>{session.createdAt.toDateString()}</TableCell>
      <TableCell>
        {current ? (
          <SignOutButton />
        ) : (
          <Button
            onClick={() => handleTerminateSession(session.token)}
            aria-label={`Revoke session on ${device}`}
          >
            Revoke
          </Button>
        )}
      </TableCell>
    </TableRow>
  );
}
