import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import UserRow from "./user-row";
import { User } from "@/types";

export default async function UsersTable({ users }: { users: User[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>User</TableHead>
          <TableHead className="hidden sm:table-cell text-center">
            Role
          </TableHead>
          <TableHead className="hidden sm:table-cell text-center">
            Verified
          </TableHead>
          <TableHead className="hidden sm:table-cell text-center">
            Status
          </TableHead>
          <TableHead className="hidden sm:table-cell">Joined</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <UserRow user={user} key={user.id} />
        ))}
      </TableBody>
    </Table>
  );
}
