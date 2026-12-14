import { Button } from "@/components/ui/button";
import {
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { User } from "@/types";

type DeleteUserDialogProps = Pick<User, "id" | "email"> & {
  closeDialog: () => void;
};

export default function DeleteUserAlertDialog({
  id,
  email,
  closeDialog,
}: DeleteUserDialogProps) {
  const router = useRouter();

  async function handleDelete(
    e: React.SubmitEvent<HTMLFormElement>,
    id: string,
  ) {
    e.preventDefault();
    const { data, error } = await authClient.admin.removeUser({ userId: id });
    if (error)
      toast.add({
        type: "error",
        title: error.statusText,
        description: error.message,
      });
    else if (data) {
      closeDialog();
      toast.add({
        type: "success",
        title: "Deleted user",
        description: `User ${email} has been removed from the database`,
      });
    }
  }

  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Delete user</AlertDialogTitle>
        <AlertDialogDescription>
          This action cannot be undone. This will permanently delete{" "}
          <span className="font-bold">{email}</span> account and remove their
          data from our servers.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <form id="form-delete" onSubmit={(e) => handleDelete(e, id)}>
          <Button form="form-delete" type="submit" variant="destructive">
            Delete user
          </Button>
        </form>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}
