"use client";

import { LoaderCircle, LogOut } from "lucide-react";
import { Button } from "../ui/button";
import { useSignOut } from "@/lib/hooks/use-signout";

export default function SignOutButton({
  className,
  variant = "outline",
  size = "default",
  ...props
}: React.ComponentProps<typeof Button>) {
  const { handleSignOut, isSigningOut } = useSignOut();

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
