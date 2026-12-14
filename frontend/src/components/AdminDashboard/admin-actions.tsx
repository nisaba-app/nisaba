"use client";

import { Button } from "@/components/ui/button";
import { Check, MoreHorizontalIcon, SquarePen, X } from "lucide-react";
import { AlertDialog } from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserX, Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import BanUserDialog from "./dialog-ban-user";
import DeleteUserDialog from "./dialog-delete-user";
import { User } from "@/types";
import EditUserDialog from "./dialog-edit-user";
import UnbanMenuItem from "./menu-item-unban";
import DialogMenuItem from "./menu-item-dialog";
import { Badge } from "../ui/badge";

export default function AdminActions({ user }: { user: User }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<"ban" | "delete" | "edit" | null>(null);

  function closeDialog() {
    setOpen(false);
    setDialog(null);
    router.refresh();
  }

  function openDialog(dialog: "ban" | "delete" | "edit") {
    setDialog(dialog);
    setOpen(true);
  }

  const { id, email, banned } = user;

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              className="size-11 sm:size-8"
            >
              <MoreHorizontalIcon />
              <span className="sr-only">Open menu for {user.name}</span>
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="w-64 sm:w-auto">
          <DropdownMenuGroup className="sm:hidden">
            <DropdownMenuLabel className="flex justify-between items-center">
              <span>Role</span>
              {(user.role == "admin" || user.role == "user") && (
                <Badge variant={user.role}>{user.role}</Badge>
              )}
            </DropdownMenuLabel>
            <DropdownMenuLabel className="flex justify-between items-center">
              <span>Verified</span>
              {user.emailVerified ? (
                <Check size={16} className="text-constructive" />
              ) : (
                <X size={16} className="text-destructive" />
              )}
            </DropdownMenuLabel>
            <DropdownMenuLabel className="flex justify-between items-center">
              <span>Status</span>
              {user.banned ? (
                <Badge variant="destructive">banned</Badge>
              ) : (
                <Badge variant="constructive">active</Badge>
              )}
            </DropdownMenuLabel>
            <DropdownMenuLabel className="flex justify-between items-center">
              <span>Joined</span>
              <span>{user.createdAt.toDateString()}</span>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator className="sm:hidden" />
          <DialogMenuItem onSelect={() => openDialog("edit")}>
            <SquarePen /> Edit user
          </DialogMenuItem>

          {banned ? (
            <UnbanMenuItem id={id} email={email} />
          ) : (
            <DialogMenuItem onSelect={() => openDialog("ban")}>
              <UserX /> Ban user
            </DialogMenuItem>
          )}

          <DialogMenuItem
            onSelect={() => openDialog("delete")}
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
    </AlertDialog>
  );
}
