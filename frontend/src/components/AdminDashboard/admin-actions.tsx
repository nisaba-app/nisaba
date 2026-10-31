"use client";

import { Button } from "@/components/ui/button";
import { MoreHorizontalIcon, SquarePen } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserX, Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import BanUserDialog from "./dialog-ban-user";
import DeleteUserDialog from "./dialog-delete-user";
import EditUserDialog from "./dialog-edit-user";
import UnbanMenuItem from "./menu-item-unban";
import DialogMenuItem from "./menu-item-dialog";
import { User } from "@/lib/auth-client";

export default function AdminActions({ user }: { user: User }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<"ban" | "delete" | "edit" | null>(null);

  function closeDialog({ refresh = false }: { refresh?: boolean } = {}) {
    setOpen(false);
    setDialog(null);
    if (refresh) router.refresh();
  }

  const { id, email, banned } = user;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon" className="size-8">
              <MoreHorizontalIcon />
              <span className="sr-only">Open menu</span>
            </Button>
          }
        />
        <DropdownMenuContent align="end">
          <DialogMenuItem onSelect={() => setDialog("edit")}>
            <SquarePen /> Edit user
          </DialogMenuItem>

          {banned ? (
            <UnbanMenuItem id={id} email={email} />
          ) : (
            <DialogMenuItem onSelect={() => setDialog("ban")}>
              <UserX /> Ban user
            </DialogMenuItem>
          )}

          <DialogMenuItem
            onSelect={() => setDialog("delete")}
            variant="destructive"
          >
            <Trash /> Delete user
          </DialogMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {open && dialog == "delete" && (
        <DeleteUserDialog id={id} email={email} closeDialog={closeDialog} />
      )}
      {open && dialog == "ban" && (
        <BanUserDialog id={id} email={email} closeDialog={closeDialog} />
      )}
      {open && dialog == "edit" && (
        <EditUserDialog user={user} closeDialog={closeDialog} />
      )}
    </Dialog>
  );
}
