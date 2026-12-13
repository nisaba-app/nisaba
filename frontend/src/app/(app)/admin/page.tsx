import { authClientServer, getServerSession } from "@/lib/auth-client-server";
import { redirect } from "next/navigation";
import UsersTable from "@/components/AdminDashboard/users-table";
import { headers } from "next/headers";
import Pagination from "@/components/Pagination/pagination";
import { User } from "@/types";
import ErrorMessage from "@/components/Error/error-message";
import Stats from "@/components/AdminDashboard/stats";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Admin page",
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // Session
  const { data: session, error: sessionError } = await getServerSession(
    await headers(),
  );
  if (sessionError)
    return (
      <ErrorMessage
        message={sessionError.message}
        status={sessionError.status}
      />
    );
  if (!session || session.user.role != "admin") redirect("/");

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
  if (error)
    return <ErrorMessage status={error.status} message={error.message} />;

  // Return component
  const users = data.users as User[];
  const totalUsers = data.total;
  const totalPages = Math.ceil(totalUsers / pageSize);

  return (
    <section>
      <h1 className="sr-only">Administration</h1>
      <Stats />
      <UsersTable users={users} />
      <Suspense>
        <Pagination totalPages={totalPages} page={currentPage} ellipsis />
      </Suspense>
    </section>
  );
}
