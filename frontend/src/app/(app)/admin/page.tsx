import { authClientServer, getServerSession } from "@/lib/auth-client";
import { redirect } from "next/navigation";
import UsersTable from "@/components/AdminDashboard/users-table";
import { headers } from "next/headers";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import CreateUsers from "@/components/AdminDashboard/create-users";
import Pagination from "@/components/Pagination/Pagination";
import { User } from "@/types";
import ErrorMessage from "@/components/Error/error-message";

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
  const pageSize = 10;
  const currentPage = Number(params.page) || 1;

  // Request list of users (ALL)
  const { data: fullData, error: fullDataError } =
    await authClientServer.admin.listUsers(
      {
        query: {
          limit: undefined,
        },
      },
      { headers: await headers() },
    );
  if (fullDataError) return <ErrorMessage message={fullDataError.message} />;

  // Request list of users (FILTERED)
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
  if (error) return <ErrorMessage message={error.message} />;

  // Return component
  const users = data.users as User[];
  const totalUsers = data.total;
  const totalPages = Math.ceil(totalUsers / pageSize);

  const verifiedUsers = fullData.users.reduce(
    (acc, curr) => (curr.emailVerified ? acc + 1 : acc),
    0,
  );

  return (
    <section>
      <div className="grid grid-cols-4 gap-4 mb-4">
        <Card className="p-2 m-0">
          <CardHeader className="p-0 m-0 gap-0">
            <CardDescription className="text-xs">Users</CardDescription>
            <CardTitle className="text-xl font-extrabold">
              {totalUsers}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="p-2 m-0">
          <CardHeader className="p-0 m-0 gap-0">
            <CardDescription className="text-xs">Verified</CardDescription>
            <CardTitle className="text-xl font-extrabold text-constructive">
              {((verifiedUsers / fullData.total) * 100).toFixed(2) + "%"}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="p-2 m-0">
          <CardHeader className="p-0 m-0 gap-0">
            <CardDescription className="text-xs">Not verified</CardDescription>
            <CardTitle className="text-xl font-extrabold text-destructive">
              {(
                ((fullData.total - verifiedUsers) / fullData.total) *
                100
              ).toFixed(2) + "%"}
            </CardTitle>
          </CardHeader>
        </Card>
        <CreateUsers totalUsers={totalUsers} />
      </div>
      <UsersTable users={users} />
      <Pagination totalPages={totalPages} page={currentPage} ellipsis />
    </section>
  );
}
