import { headers } from "next/headers";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import CreateUsers from "@/components/AdminDashboard/create-users";
import ErrorMessage from "@/components/Error/error-message";
import { fetchUsersStats } from "@/lib/fetch";

function StatCard({
  description,
  title,
  titleColor,
}: {
  description: string;
  title: string | number;
  titleColor?: string;
}) {
  return (
    <Card className="p-2 m-0">
      <CardHeader className="p-0 m-0 gap-0">
        <CardDescription className="text-xs">{description}</CardDescription>
        <CardTitle className={`text-xl font-extrabold ${titleColor}`}>
          {title}
        </CardTitle>
      </CardHeader>
    </Card>
  );
}

export default async function Stats() {
  const { data, error } = await fetchUsersStats(await headers());
  if (error)
    return <ErrorMessage message={error.message} status={error.status} />;
  const { total, verified, notVerified, banned } = data;

  return (
    <div className="grid grid-cols-5 gap-4 mb-4">
      <StatCard description="Users" title={total} />
      <StatCard
        description="Verified"
        title={((verified / total) * 100).toFixed(1) + "%"}
        titleColor="text-constructive"
      />
      <StatCard
        description="Not verified"
        title={((notVerified / total) * 100).toFixed(1) + "%"}
        titleColor="text-destructive"
      />
      <StatCard
        description="Banned"
        title={((banned / total) * 100).toFixed(1) + "%"}
        titleColor="text-destructive"
      />
      <CreateUsers totalUsers={total} />
    </div>
  );
}
