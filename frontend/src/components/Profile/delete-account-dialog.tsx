"use client";

import { authClient } from "@/lib/auth-client";
import { Button } from "../ui/button";
import { toast } from "../ui/toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import { useState } from "react";

export default function DeleteUserButton() {
  const [open, setOpen] = useState<boolean>(false);
  async function handleDelete() {
    const { data, error } = await authClient.deleteUser();
    if (error) {
      toast.add({
        type: "error",
        title: error.statusText,
        description: error.message,
      });
    } else {
      setOpen(false);
      toast.add({
        type: "data",
        title: data.message,
        description:
          "To confirm account deletion follow the instructions sent to your email",
      });
    }
  }
  return (
    <AlertDialog
      open={open}
      onOpenChange={setOpen}
      onOpenChangeComplete={setOpen}
    >
      <AlertDialogTrigger
        render={
          <Button
            variant="destructive"
            className="w-fit border border-destructive"
            aria-describedby="delete-description"
          >
            Delete your account
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete account</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete your account, comments, discussions and
            messages. This action is irreversible. Are you sure?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel type="button">Cancel</AlertDialogCancel>
          <AlertDialogAction
            type="button"
            variant="destructive"
            onClick={handleDelete}
          >
            Delete account
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
