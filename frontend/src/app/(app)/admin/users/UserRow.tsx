import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { TableCell, TableRow } from "@/components/ui/table";
import { Check, X } from "lucide-react";
import AdminUserActions from "./actions";
import { UserWithRole } from "better-auth/plugins";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function UserRow({
  user,
}: {
  user: UserWithRole & { fullName: string };
}) {
  return (
    <TableRow>
      <TableCell>
        <Item>
          <ItemMedia>
            <Avatar>
              {user.image && <AvatarImage src={user.image} />}
              <AvatarFallback>{user.name[0].toUpperCase()}</AvatarFallback>
            </Avatar>
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{user.name}</ItemTitle>
            {/* <ItemDescription>{user.fullName}</ItemDescription> */}
            <ItemDescription>{user.email}</ItemDescription>
          </ItemContent>
        </Item>
      </TableCell>
      <TableCell>
        {(user.role == "admin" || user.role == "user") && (
          <Badge variant={user.role}>{user.role}</Badge>
        )}
      </TableCell>
      <TableCell>
        {user.emailVerified ? (
          <Check size={16} className="text-constructive" />
        ) : (
          <X size={16} className="text-destructive" />
        )}
      </TableCell>
      <TableCell>
        <>
          {!user.banned && <Badge variant="constructive">active</Badge>}
          {user.banned && (
            <Tooltip>
              <TooltipTrigger className="cursor-default">
                <Badge variant="destructive">banned</Badge>
              </TooltipTrigger>
              <TooltipContent className="flex-col">
                <p>
                  Banned until {user?.banExpires?.toDateString() || "Unknown"}
                </p>
                <p>{user.banReason || "No reason"}</p>
              </TooltipContent>
            </Tooltip>
          )}
        </>
      </TableCell>
      <TableCell>{user.createdAt.toDateString()}</TableCell>
      <TableCell>
        <AdminUserActions
          userId={user.id}
          email={user.email}
          banned={user.banned}
        />
      </TableCell>
    </TableRow>
  );
}
