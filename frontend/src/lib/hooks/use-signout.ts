import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function useSignOut() {
  const [isSigningOut, setIsSigningOut] = useState(false);

  const router = useRouter();

  async function handleSignOut() {
    setIsSigningOut(true);
    const { error } = await authClient.signOut();
    if (error) {
      setIsSigningOut(false);
    }
    router.refresh();
  }
  return { isSigningOut, handleSignOut };
}
