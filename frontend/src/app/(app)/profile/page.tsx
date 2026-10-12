import { getServerSession } from "@/lib/auth-client";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Sessions from "@/components/Profile/sessions";
import PasswordForm from "@/components/Profile/password-form";
import ProfileForm from "@/components/Profile/profile-form";
import EmailForm from "@/components/Profile/email-form";
import AvatarDropzone from "@/components/Profile/avatar-dropzone";

export default async function ProfilePage() {
  const { data, error } = await getServerSession(await headers());
  if (!data || error) redirect("/");
  const { user } = data;

  return (
    <div className="mx-8 mt-20">
      <div className="flex flex-col sm:flex-row justify-between mb-8">
        <h1 className="text-2xl w-full">Profile</h1>
        <AvatarDropzone user={user} />
      </div>
      <div className="space-y-8 mb-12">
        <ProfileForm user={user} />
        <EmailForm email={user.email} />
        <PasswordForm />
      </div>
      <h2 className="text-xl">Active sessions</h2>
      <div className="space-y-8">
        <Sessions />
      </div>
    </div>
  );
}
