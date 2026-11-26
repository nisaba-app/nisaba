"use client";

import { Button } from "@/components/ui/button";
import {
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { User } from "@/types";
import EditUserForm from "./form-edit-user";

type EditUserDialogProps = {
  user: User;
  closeDialog: () => void;
};

export default function EditUserDialog({
  user,
  closeDialog,
}: EditUserDialogProps) {
  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Edit user</AlertDialogTitle>
      </AlertDialogHeader>
      <EditUserForm user={user} closeDialog={closeDialog} />
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <Button type="submit" form="edit-user">
          Save changes
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}
