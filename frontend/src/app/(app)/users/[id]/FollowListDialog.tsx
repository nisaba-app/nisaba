import { UserResultRow } from "@/components/Results/user-result-row";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FollowUser } from "@/types";
import Link from "next/link";

export default function FollowListDialog({
  title,
  open,
  onOpenChange,
  users,
  loading,
  error,
}: {
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  users: FollowUser[];
  loading: boolean;
  error: string | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {loading && <p>Cargando...</p>}
        {error && <p>{error}</p>}
        {!loading && !error && users.length === 0 && <p>No hay usuarios</p>}
        {!loading && !error && users.length > 0 && (
          <ScrollArea className="h-72">
            <ul className="space-y-1">
              {users.map((u) => (
                <li key={u.id}>
                  <Link href={`/users/${u.id}`} className="flex min-w-0">
                    <UserResultRow
                      user={u}
                      className="border-b border-border/40"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}
