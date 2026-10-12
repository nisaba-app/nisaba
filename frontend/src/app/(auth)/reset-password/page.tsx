import ResetPasswordForm from "@/components/Auth/form-reset-password";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const token = (await searchParams).token;
  if (!token || Array.isArray(token)) return <p>Redirect to error page</p>;
  return (
    <div className="mt-20">
      <ResetPasswordForm token={token} />
    </div>
  );
}
