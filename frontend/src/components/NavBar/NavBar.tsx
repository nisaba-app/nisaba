"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "../ui/button";
import { authClient } from "@/lib/auth-client";

export default function NavBar() {
  const pathname = usePathname();
  const {
    data: session,
    isPending, //loading state
    error, //error object
    refetch, //refetch the session
  } = authClient.useSession();

  async function handleSignOut() {
    await authClient.signOut();
  }

  return (
    <nav className="wfull flex gap-2 justify-end">
      {!session && (
        <>
          <Link
            href={pathname == "/" ? "login" : `/login?redirect=${pathname}`}
          >
            Login
          </Link>
          <Link
            href={
              pathname == "/" ? "register" : `/register?redirect=${pathname}`
            }
          >
            Sign up
          </Link>
        </>
      )}
      {session && (
        <>
          <Button onClick={handleSignOut}>Sign out</Button>
          <span>{session.user.email} is logged in</span>
        </>
      )}
    </nav>
  );
}
