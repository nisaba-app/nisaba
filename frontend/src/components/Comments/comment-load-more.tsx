import { CommentWithReplies } from "@/types";
import { buttonVariants } from "@/components/ui/button";
import { CirclePlus } from "lucide-react";
import Link from "next/link";
import { useCreateQuery } from "@/lib/hooks/use-create-query";

export default function CommentLoadMore({
  comment,
}: {
  comment: CommentWithReplies;
}) {
  const { href } = useCreateQuery("at", comment.id);

  return (
    <div className="flex items-center gap-1 text-muted-foreground/75 relative z-10">
      <Link
        href={href}
        className={buttonVariants({ variant: "ghost", size: "icon" })}
      >
        <CirclePlus className="bg-background rounded-full" />
      </Link>
      <Link href={href} className="text-xs">
        Load {comment.replies.length} more{" "}
        {comment.replies.length == 1 ? "reply" : "replies"}
      </Link>
    </div>
  );
}
