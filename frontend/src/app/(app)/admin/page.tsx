import { authClientServer, getServerSession } from "@/lib/auth-client-server";
import { redirect } from "next/navigation";
import UsersTable from "@/components/AdminDashboard/users-table";
import { headers } from "next/headers";
import Pagination from "@/components/Pagination/Pagination";
import { User } from "@/types";
import ErrorMessage from "@/components/Error/error-message";
import Stats from "@/components/AdminDashboard/stats";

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

  return (
    <section>
      <Stats />
      <UsersTable users={users} />
      <Pagination totalPages={totalPages} page={currentPage} ellipsis />
    </section>
  );
}
