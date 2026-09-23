"use client";

import { Button } from "@/components/ui/button";
import { MoreHorizontalIcon } from "lucide-react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import { UserX, UserCheck, Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import BanUserDialog from "./ban-user-dialog";
import DeleteUserDialog from "./delete-user-dialog";
import { toast } from "@/components/ui/toast";

export default function AdminUserActions({
  userId,
  email,
  banned,
}: {
  userId: string;
  email: string;
  banned: boolean | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<"ban" | "delete" | null>(null);

  async function handleUnban(userId: string) {
    const { data, error } = await authClient.admin.unbanUser({ userId });
    router.refresh();
    if (error)
      toast.add({
        type: "error",
        title: error.statusText,
        description: error.message,
      });
    else if (data) {
      router.refresh();
      toast.add({
        type: "success",
        title: "Unbanned user",
        description: `User ${email} has been unbanned`,
      });
    }
  }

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
          {banned && (
            <DropdownMenuItem onClick={() => handleUnban(userId)}>
              <UserCheck /> Unban user
            </DropdownMenuItem>
          )}
          {!banned && (
            <DialogTrigger
              nativeButton={false}
              render={
                <DropdownMenuItem onClick={() => setDialog("ban")}>
                  <UserX /> Ban user
                </DropdownMenuItem>
              }
            />
          )}
          <DialogTrigger
            nativeButton={false}
            render={
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setDialog("delete")}
              >
                <Trash /> Delete user
              </DropdownMenuItem>
            }
          />
        </DropdownMenuContent>
      </DropdownMenu>
      {open && dialog == "delete" && (
        <DeleteUserDialog
          userId={userId}
          email={email}
          setOpen={setOpen}
          setDialog={setDialog}
        />
      )}
      {open && dialog == "ban" && (
        <BanUserDialog
          userId={userId}
          email={email}
          setOpen={setOpen}
          setDialog={setDialog}
        />
      )}
    </Dialog>
  );
}
