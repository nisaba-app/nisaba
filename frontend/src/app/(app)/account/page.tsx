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
import { H1 } from "@/components/Headings/headings";
import {
  SettingsCard,
  SettingsRow,
} from "@/components/Account/settings-layout";
import TwoFactorForm from "@/components/TwoFactorSetting/two-factor-form";
import ErrorMessage from "@/components/Error/error-message";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "My account",
};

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
      <H1 variant="serif" className="mb-1">
        Account
      </H1>
      <p className="text-sm text-muted-foreground">
        Manage your personal details, security, and account data.
      </p>

      <div className="mt-6 space-y-6">
        <SettingsCard
          id="profile"
          title="Profile"
          description="How your account appears to other members."
        >
          <SettingsRow
            id="avatar"
            title="Avatar"
            description="Upload or remove your profile picture."
          >
            <AvatarDropzone user={user} />
          </SettingsRow>
          <SettingsRow
            id="personal-details"
            title="Personal details"
            description="Your full name and username."
          >
            <ProfileForm user={user} />
          </SettingsRow>
          <SettingsRow
            id="email"
            title="Email address"
            description="Used for account notifications."
          >
            <EmailForm email={user.email} />
          </SettingsRow>
        </SettingsCard>

        <SettingsCard
          id="security"
          title="Security"
          description="Sign-in credentials and active access."
        >
          <SettingsRow
            id="password"
            title="Password"
            description={
              isOAuth
                ? "Managed by your sign-in provider."
                : "Change the password used to sign in."
            }
          >
            {isOAuth ? (
              <p className="text-sm text-muted-foreground">
                Your password is managed by your auth provider.
              </p>
            ) : (
              <PasswordForm />
            )}
          </SettingsRow>
          <SettingsRow
            id="two-factor"
            title="Two-factor authentication"
            description={
              isOAuth
                ? "Managed by your OAuth provider."
                : "Add a second step at sign-in."
            }
          >
            {isOAuth ? (
              <p className="text-sm text-muted-foreground">
                Your 2FA is managed by your auth provider.
              </p>
            ) : (
              <TwoFactorForm />
            )}
          </SettingsRow>
          <SettingsRow
            id="sessions"
            title="Active sessions"
            description="Devices currently signed in to your account."
          >
            <Sessions />
          </SettingsRow>
        </SettingsCard>

        <SettingsCard
          id="account-data"
          title="Account data"
          description="Download your data or close your account."
        >
          <SettingsRow
            id="export"
            title="Export data"
            description="Download a JSON copy of your profile and activity."
            align="end"
          >
            <ExportDataButton />
          </SettingsRow>
          <SettingsRow
            id="delete"
            title="Delete account"
            description="Permanently removes your account and content. This cannot be undone."
            destructive
            align="end"
          >
            <DeleteUserButton />
          </SettingsRow>
        </SettingsCard>
      </div>
    </section>
  );
}
