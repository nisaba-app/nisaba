"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import AuthPopover from "../Auth/auth-popover";
import SignOutButton from "../Auth/button-sign-out";

export default function NavBar() {
  const router = useRouter();
  const {
    data: session,
    isPending, //loading state
    error, //error object
    refetch, //refetch the session
  } = authClient.useSession();

  return (
    <nav className="wfull flex gap-2 justify-end">
      {!session && <AuthPopover />}
      {session && <SignOutButton />}
    </nav>
  );
}
