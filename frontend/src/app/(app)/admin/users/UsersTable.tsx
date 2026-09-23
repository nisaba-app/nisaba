import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserWithRole } from "better-auth/plugins";
import UserRow from "./UserRow";

type UserWithRoleAndFullName = UserWithRole & { fullName: string };

export default async function UsersTable({
  users,
}: {
  users: UserWithRoleAndFullName[];
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>User</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Verified</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Joined</TableHead>
          <TableHead>Actions</TableHead>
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
