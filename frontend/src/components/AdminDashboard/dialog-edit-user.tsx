"use client";

import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { User } from "@/lib/auth-client";
import EditUserForm from "./form-edit-user";

type EditUserDialogProps = {
  user: User;
  closeDialog: (opts?: { refresh?: boolean }) => void;
};

export default function EditUserDialog({
  user,
  closeDialog,
}: EditUserDialogProps) {
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Edit user</DialogTitle>
      </DialogHeader>
      <EditUserForm user={user} closeDialog={closeDialog} />
      <DialogFooter>
        <DialogClose
          render={
            <Button variant="outline" type="button">
              Cancel
            </Button>
          }
        />
        <Button type="submit" form="edit-user">
          Save changes
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
