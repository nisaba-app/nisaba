import { authClientServer, getServerSession } from "@/lib/auth-client";
import { redirect } from "next/navigation";
import UsersTable from "./users/UsersTable";
import { headers } from "next/headers";
import { UserWithRole } from "better-auth/plugins";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import CreateUsers from "./users/create-users";
import Pagination from "@/components/Pagination/Pagination";

type UserWithRoleAndFullName = UserWithRole & { fullName: string };

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // Session
  const { data: session, error: sessionError } = await getServerSession(
    await headers(),
  );
  if (sessionError || !session || session.user.role != "admin") redirect("/");

  // Query params
  const params = await searchParams;
  const pageSize = 25;
  const currentPage = Number(params.page) || 1;

  // Request list of users
  const { data, error } = await authClientServer.admin.listUsers(
    {
      query: {
        limit: pageSize,
        offset: (currentPage - 1) * pageSize,
        sortBy: "email",
      },
    },
    { headers: await headers() },
  );
  // Return error message if error
  if (error) return <p>Error: {error.message}</p>;

  // Return component
  const users = data.users as UserWithRoleAndFullName[];
  const totalUsers = data.total;
  const totalPages = Math.ceil(totalUsers / pageSize);

  return (
    <>
      <div>
        <Card>
          <CardHeader>
            <CardDescription>Users</CardDescription>
            <CardTitle className="text-2xl">{totalUsers}</CardTitle>
          </CardHeader>
        </Card>
        <CreateUsers totalUsers={totalUsers} />
      </div>
      <UsersTable users={users} />
      <Pagination totalPages={totalPages} page={currentPage} />
    </>
  );
}
