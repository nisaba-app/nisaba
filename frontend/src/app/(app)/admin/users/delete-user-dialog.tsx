import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type DeleteUserDialogProps = {
  userId: string;
  email: string;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setDialog: React.Dispatch<React.SetStateAction<"delete" | "ban" | null>>;
};

export default function DeleteUserDialog({
  userId,
  email,
  setOpen,
  setDialog,
}: DeleteUserDialogProps) {
  const router = useRouter();

  async function handleDelete(
    e: React.SubmitEvent<HTMLFormElement>,
    userId: string,
  ) {
    e.preventDefault();
    const { data, error } = await authClient.admin.removeUser({ userId });
    setOpen(false);
    setDialog(null);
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
        title: "Deleted user",
        description: `User ${email} has been removed from the database`,
      });
    }
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Delete user</DialogTitle>
        <DialogDescription>
          This action cannot be undone. This will permanently delete{" "}
          <span className="font-bold">{email}</span> account and remove their
          data from our servers.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <DialogClose render={<Button type="button">Cancel</Button>} />
        <form id="form-delete" onSubmit={(e) => handleDelete(e, userId)}>
          <Button form="form-delete" type="submit" variant="destructive">
            Delete user
          </Button>
        </form>
      </DialogFooter>
    </DialogContent>
  );
}
