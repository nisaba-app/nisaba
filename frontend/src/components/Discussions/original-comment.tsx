import { DiscussionWithComments } from "@/types";
import { H1 } from "../Headings/headings";
import { MessageSquare } from "lucide-react";
import { Badge } from "../ui/badge";

export default function OriginalComment({
  discussion,
}: {
  discussion: DiscussionWithComments;
}) {
  const replyCount = discussion.comments.length - 1;

  return (
    <div>
      <H1 className="mt-2 mb-4 text-3xl" bold variant="serif">
        {discussion.title}
      </H1>
      <p className="whitespace-break-spaces mb-4">
        {discussion.comments[0].content}
      </p>
      <Badge
        variant={replyCount === 0 ? "outline" : "default"}
        className="flex shrink-0 gap-1 rounded-sm"
        data-icon="inline-start"
        aria-label={`${replyCount} comments`}
      >
        <MessageSquare />
        {replyCount} {replyCount == 1 ? "reply" : "replies"}
      </Badge>
    </div>
  );
}
