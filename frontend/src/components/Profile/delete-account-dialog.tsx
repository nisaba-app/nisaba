"use client";

import { authClient } from "@/lib/auth-client";
import { Button } from "../ui/button";
import { toast } from "../ui/toast";
import { useRouter } from "next/navigation";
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

export default function DeleteUserButton() {
  const router = useRouter();
  async function handleDelete() {
    const { data, error } = await authClient.deleteUser();
    if (error)
      toast.add({
        type: "error",
        title: error.statusText,
        description: error.message,
      });
    else {
      toast.add({ type: "data", description: data.message });
      router.refresh();
    }
  }
  return (
    <div>
      <p className="text-sm text-muted-foreground">
        This will permanently delete your account, comments, discussions and
        messages. This action is irreversible.
      </p>
      <AlertDialog>
        <AlertDialogTrigger
          render={
            <Button
              variant="destructive"
              className="mt-2 w-fit border border-destructive"
            >
              Delete your account
            </Button>
          }
        />
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete account</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete your account, comments, discussions
              and messages. This action is irreversible. Are your sure?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel type="button">Cancel</AlertDialogCancel>
            <form id="form-delete" onSubmit={handleDelete}>
              <AlertDialogAction type="submit" variant="destructive">
                Delete account
              </AlertDialogAction>
            </form>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
