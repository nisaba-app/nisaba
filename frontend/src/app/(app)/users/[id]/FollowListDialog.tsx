import Avatar from "@/components/Avatar/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FollowUser } from "@/types";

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
          <ScrollArea className="h-25">
            <ul>
              {users.map((u) => (
                <li key={u.id} className="flex gap-5 items-center">
                  <Avatar user={u} link name />
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}
