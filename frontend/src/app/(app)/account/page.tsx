import { getServerSession, listServerAccounts } from "@/lib/auth-client-server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Sessions from "@/components/Profile/sessions";
import PasswordForm from "@/components/Profile/password-form";
import ProfileForm from "@/components/Profile/profile-form";
import EmailForm from "@/components/Profile/email-form";
import AvatarDropzone from "@/components/Profile/avatar-dropzone";
import ExportDataButton from "@/components/Profile/export-data-button";
import DeleteUserButton from "@/components/Profile/delete-account-dialog";
import { H1, H2 } from "@/components/Headings/headings";
import { cn } from "cn";
import TwoFactorForm from "@/components/TwoFactorSetting/two-factor-form";
import ErrorMessage from "@/components/Error/error-message";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "My account",
};

function AccountSection({
  title,
  children,
  destructive = false,
}: {
  title: string;
  destructive?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <section className="flex sm:flex-row flex-col gap-4 sm:gap-16 border rounded-sm p-4 bg-card">
      <H2
        className={cn("w-full sm:w-1/2 m-0", destructive && "text-destructive")}
      >
        {title}
      </H2>
      <div className="w-full space-y-4">{children}</div>
    </section>
  );
}

export default async function AccountPage() {
  const { data, error } = await getServerSession(await headers());
  if (error)
    return <ErrorMessage message={error.message} status={error.status} />;
  if (!data) redirect("/");

  const { data: accounts, error: accountsError } = await listServerAccounts(
    await headers(),
  );
  if (accountsError)
    return (
      <ErrorMessage
        message={accountsError.message}
        status={accountsError.status}
      />
    );
  const { user } = data;
  const isOAuth = accounts.some((a) => a.providerId != "credential");

  return (
    <section>
      <H1 variant="serif" className="">
        Account
      </H1>
      <div className="space-y-8">
        <AccountSection title="Profile">
          <div className="w-full space-y-2">
            <div className="w-full flex justify-between items-center gap-3">
              <h3 className="text-sm font-medium w-full">Avatar:</h3>
              <div className="w-full">
                <AvatarDropzone user={user} />
              </div>
            </div>
            <ProfileForm user={user} />
            <EmailForm email={user.email} />
          </div>
        </AccountSection>
        <AccountSection title="Password and authentication">
          {isOAuth ? (
            <p className="text-muted-foreground text-sm">
              Your password is managed by your auth provider
            </p>
          ) : (
            <>
              <PasswordForm />
              <TwoFactorForm />
            </>
          )}
        </AccountSection>
        <AccountSection title="Export account data">
          <ExportDataButton />
        </AccountSection>
        <AccountSection title="Sessions">
          <Sessions />
        </AccountSection>
        <AccountSection title="Delete account" destructive>
          <DeleteUserButton />
        </AccountSection>
      </div>
    </section>
  );
}
