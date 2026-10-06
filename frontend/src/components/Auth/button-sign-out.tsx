"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, LogOut } from "lucide-react";
import { Button } from "../ui/button";
import { authClient } from "@/lib/auth-client";

export default function SignOutButton({
  className,
  variant = "outline",
  size = "default",
  ...props
}: React.ComponentProps<typeof Button>) {
  const [isSigningOut, setIsSigningOut] = React.useState(false);
  const router = useRouter();
  async function handleSignOut() {
    setIsSigningOut(true);
    const { error } = await authClient.signOut();
    if (error) {
      console.error("Sign out failed:", error.message);
      setIsSigningOut(false);
    }
    router.push("/");
  }

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      onClick={handleSignOut}
      disabled={isSigningOut}
      {...props}
    >
      {isSigningOut ? (
        <LoaderCircle className="size-4 animate-spin" />
      ) : (
        <LogOut className="size-4" />
      )}
      {isSigningOut ? "Signing out…" : "Sign out"}
    </Button>
  );
}
