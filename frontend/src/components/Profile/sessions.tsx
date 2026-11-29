import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getServerSession, listServerSessions } from "@/lib/auth-client-server";
import { headers } from "next/headers";
import SessionRow from "./session-row";

export default async function Sessions() {
  const { data: currentSession, error: sessionError } = await getServerSession(
    await headers(),
  );
  if (!currentSession || sessionError) return null;
  const { data: sessions, error } = await listServerSessions(await headers());
  if (error)
    return (
      <p className="text-destructive">
        Error retrieving sessions: {error.message}
      </p>
    );

  return (
    <Table aria-label="Active sessions">
      <TableHeader>
        <TableRow>
          <TableHead>Device</TableHead>
          <TableHead>Created</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sessions.map((s) => (
          <SessionRow
            session={s}
            key={s.id}
            current={s.id == currentSession.session.id}
          />
        ))}
      </TableBody>
    </Table>
  );
}
