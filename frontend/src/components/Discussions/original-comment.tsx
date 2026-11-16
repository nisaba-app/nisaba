import { DiscussionWithComments } from "@/types";
import { H1 } from "../Headings/headings";
import { MessageCircle } from "lucide-react";

export default function OriginalComment({
  discussion,
}: {
  discussion: DiscussionWithComments;
}) {
  return (
    <div>
      <H1 className="mt-2 mb-4 text-3xl" bold variant="serif">
        {discussion.title}
      </H1>
      <p className="whitespace-break-spaces mb-4">
        {discussion.comments[0].content}
      </p>
      <span className="inline-flex gap-1 text-xs items-center bg-accent px-2 py-1 rounded-xl">
        <MessageCircle size="20" /> {discussion.comments.length - 1} replies
      </span>
    </div>
  );
}
