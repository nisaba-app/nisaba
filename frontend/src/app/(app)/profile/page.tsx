import { getServerSession, listServerAccounts } from "@/lib/auth-client";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Sessions from "@/components/Profile/sessions";
import PasswordForm from "@/components/Profile/password-form";
import ProfileForm from "@/components/Profile/profile-form";
import EmailForm from "@/components/Profile/email-form";
import AvatarDropzone from "@/components/Profile/avatar-dropzone";
import ExportDataButton from "@/components/Profile/export-data-button";
import DeleteUserButton from "@/components/Profile/delete-account-dialog";
import TwoFactorSettings from "@/components/TwoFactorSetting/TwoFactorSetting";

export default async function ProfilePage() {
  const { data, error } = await getServerSession(await headers());
  const { data: accounts, error: accountsError } = await listServerAccounts(
    await headers(),
  );
  if (!data || error || accountsError) redirect("/");
  const { user } = data;
  const isOAuth = accounts.some((a) => a.providerId != "credential");

  return (
    <section>
      <div className="flex flex-col sm:flex-row justify-between mb-8">
        <h1 className="text-2xl w-full">Profile</h1>
        <AvatarDropzone user={user} />
      </div>
      <div className="space-y-8 mb-12">
        <ProfileForm user={user} />
        <EmailForm email={user.email} />
        {isOAuth ? (
          <span>Your password is managed by your auth provider</span>
        ) : (
          <>
            <PasswordForm />
            <section className="space-y-4">
              <h2 className="text-xl">Two-factor authentication</h2>
              <TwoFactorSettings />
            </section>
          </>
        )}
      </div>
      <div>
        <ExportDataButton />
      </div>
      <div className="flex mb-16">
        <DeleteUserButton />
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="text-xl">Active sessions</h2>
        <div className="space-y-8">
          <Sessions />
        </div>
      </div>
    </section>
  );
}
