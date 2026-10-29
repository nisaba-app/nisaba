import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
          <ul>
            {users.map((u) => (
              <ScrollArea className="h-25">
                <Link href={`/users/${u.id}`}>
                  <li key={u.id} className="flex gap-5">
                    {
                      <Avatar>
                        {u.image ? (
                          <AvatarImage src={u.image}></AvatarImage>
                        ) : (
                          <AvatarFallback>...</AvatarFallback>
                        )}
                      </Avatar>
                    }
                    <span>{u.name}</span>
                  </li>
                </Link>
              </ScrollArea>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
