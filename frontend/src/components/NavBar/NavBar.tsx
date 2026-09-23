"use client";

import { useRouter } from "next/navigation";
import { Button } from "../ui/button";
import { authClient } from "@/lib/auth-client";
import AuthPopover from "../Auth/AuthPopover";

export default function NavBar() {
  const router = useRouter();
  const {
    data: session,
    isPending, //loading state
    error, //error object
    refetch, //refetch the session
  } = authClient.useSession();

  async function handleSignOut() {
    await authClient.signOut({
      fetchOptions: {
        onSuccess() {
          router.push("/");
        },
      },
    });
  }

  return (
    <nav className="wfull flex gap-2 justify-end">
      {!session && <AuthPopover />}
      {session && <Button onClick={handleSignOut}>Sign out</Button>}
    </nav>
  );
}
