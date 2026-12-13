import { Badge } from "@/components/ui/badge";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { TableCell, TableRow } from "@/components/ui/table";
import { Check, Shield, X } from "lucide-react";
import AdminActions from "./admin-actions";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { User } from "@/types";
import Avatar from "../Avatar/avatar";
import Link from "next/link";

export default function UserRow({ user }: { user: User }) {
  return (
    <TableRow>
      <TableCell>
        <Item className="p-0">
          <ItemMedia>
            <Avatar user={user} size="lg" />
          </ItemMedia>
          <ItemContent className="gap-0">
            <Link
              href={`/users/${user.id}`}
              className="flex min-h-11 flex-col justify-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ItemTitle>{user.name}</ItemTitle>
              <ItemDescription>{user.email}</ItemDescription>
            </Link>
          </ItemContent>
        </Item>
      </TableCell>
      <TableCell className="hidden sm:table-cell text-center">
        {(user.role == "admin" || user.role == "user") && (
          <Badge variant={user.role} className="capitalize">
            {user.role === "admin" ? (
              <Shield aria-hidden="true" fill="currentColor" />
            ) : null}
            {user.role}
          </Badge>
        )}
      </TableCell>
      <TableCell className="hidden sm:table-cell text-center align-middle">
        <div className="flex items-center justify-center">
          {user.emailVerified ? (
            <Check size={16} className="text-constructive" />
          ) : (
            <X size={16} className="text-destructive" />
          )}
        </div>
      </TableCell>
      <TableCell className="hidden sm:table-cell text-center">
        <>
          {!user.banned && <Badge variant="constructive">active</Badge>}
          {user.banned && (
            <Tooltip>
              <TooltipTrigger className="cursor-default">
                <Badge variant="destructive">banned</Badge>
              </TooltipTrigger>
              <TooltipContent className="flex-col">
                <p>
                  {user?.banExpires
                    ? `Banned until ${user.banExpires.toDateString()}`
                    : "Banned forever"}
                </p>
                <p>{user.banReason || "No reason"}</p>
              </TooltipContent>
            </Tooltip>
          )}
        </>
      </TableCell>
      <TableCell className="hidden sm:table-cell">
        {user.createdAt.toDateString()}
      </TableCell>
      <TableCell className="text-right">
        <AdminActions user={user} />
      </TableCell>
    </TableRow>
  );
}
