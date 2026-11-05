import {
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { deleteComment, hideComment } from "@/lib/fetch";
import { useRouter } from "next/navigation";
import { toast } from "../ui/toast";

export default function DeleteCommentDialog({
  commentId,
}: {
  commentId: number;
}) {
  const router = useRouter();

  async function handleDelete(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    //const { data, error } = await deleteComment(commentId);
    const { data, error } = await hideComment(commentId);
    if (error) {
      toast.add({
        type: "error",
        title: "Error",
        description: error.message,
      });
    } else if (data) {
      router.refresh();
      toast.add({
        type: "success",
        title: "Deleted comment",
        description: `Comment has been set to ${data.status}`,
      });
    }
  }

  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Delete comment</AlertDialogTitle>
        <AlertDialogDescription>
          This will permanently remove your reply from this discussion.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel type="button">Cancel</AlertDialogCancel>
        <form id="form-delete" onSubmit={handleDelete}>
          <AlertDialogCancel type="submit" variant="destructive">
            Confirm
          </AlertDialogCancel>
        </form>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}
