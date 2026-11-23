import { DiscussionWithUser } from "@/types";
import Link from "next/link";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import { MessageSquare } from "lucide-react";
import Avatar from "../Avatar/avatar";
import { formatRelativeDate } from "@/lib/utils";

export default function DiscussionHeatTable({
  items,
}: {
  items: DiscussionWithUser[];
}) {
  return (
    <div>
      {items.map((d) => (
        <Card key={d.id} className="relative p-5">
          <CardContent>
            <div className="flex flex-row justify-between gap-2 mb-5 p-0">
              <Badge
                variant="default"
                className="truncate text-xs flex shrink-0 gap-1 rounded-sm"
                data-icon="inline-start"
                aria-label={`${d.bookTitle} Book Title`}
              >
                {d.bookTitle}
              </Badge>
              <Badge
                variant="default"
                className="text-xs flex shrink-0 gap-1 rounded-sm"
                data-icon="inline-start"
                aria-label={`${d.commentCount} Comments`}
              >
                {d.commentCount}
                <MessageSquare>{d.commentCount}</MessageSquare>
              </Badge>
            </div>
          </CardContent>
          <CardContent>
            <Link
              href={`/discussions/${d.id}`}
              className="block truncate text-xl font-regular after:absolute after:inset-0"
            >
              {d.title}
            </Link>
          </CardContent>

          <CardContent>
            <div className="flex items-center gap-2 text-sm">
              <Avatar user={d.user} size="sm" name bold link />
              <span className="text-muted-foreground">•</span>
              <span>{formatRelativeDate(d.createdAt)}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
