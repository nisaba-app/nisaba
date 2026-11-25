import Link from "next/link";
import { Book, MessageSquare } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Avatar from "@/components/Avatar/avatar";
import { formatRelativeDate } from "@/lib/utils";
import type { DiscussionWithUser } from "@/types";

export default function DiscussionRow({
  item,
  showBookTitle = false,
  showAvatar = true,
}: {
  item: DiscussionWithUser;
  showBookTitle?: boolean;
  showAvatar?: boolean;
}) {
  const commentCount = item.commentCount - 1;

  return (
    <Card className="group/row relative rounded-none bg-muted/10 p-4 shadow-none ring-0 transition-colors has-[[data-row-overlay]:hover]:bg-muted/20">
      {/* Row-wide click target — first in tab order */}
      <Link
        href={`/discussions/${item.id}`}
        aria-label={`View discussion: ${item.title}`}
        data-row-overlay
        className="absolute inset-0 z-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      />
      <CardContent className="flex flex-col gap-4 p-0">
        {showBookTitle && (
          <Badge
            variant="default"
            className="w-fit max-w-full truncate flex gap-1 rounded-sm"
            data-icon="inline-start"
            aria-label={`${item.bookTitle} Book Title`}
          >
            <Book></Book>
            {item.bookTitle}
          </Badge>
        )}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="min-w-0 flex-1 truncate font-eb-garamond text-xl font-medium leading-snug tracking-normal text-foreground group-has-[[data-row-overlay]:hover]/row:underline">
              {item.title}
            </h3>
            <Badge
              variant={commentCount === 0 ? "outline" : "default"}
              className="flex shrink-0 gap-1 rounded-sm"
              data-icon="inline-start"
              aria-label={`${commentCount} comments`}
            >
              <MessageSquare />
              {commentCount}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-sm">
            {showAvatar && (
              <>
                <Avatar user={item.user} size="sm" name bold link />
                <span className="text-muted-foreground">•</span>
              </>
            )}
            <span className="text-xs text-muted-foreground">
              {formatRelativeDate(item.createdAt)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
