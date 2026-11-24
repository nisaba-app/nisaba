import ResetPasswordForm from "@/components/Auth/form-reset-password";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reset your password",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const token = (await searchParams).token;
  if (!token || Array.isArray(token))
    throw new Error("Reset password token not valid");
  return (
    <div className="mt-4 sm:mt-20 flex items-center justify-center">
      <ResetPasswordForm token={token} />
    </div>
  );
}
