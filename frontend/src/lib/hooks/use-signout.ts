import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function useSignOut() {
  const [isSigningOut, setIsSigningOut] = useState(false);

  const router = useRouter();

  const handleSignOut = useCallback(async () => {
    setIsSigningOut(true);
    await authClient.signOut();
    setIsSigningOut(false);
    router.refresh();
  }, []);

  return { isSigningOut, handleSignOut };
}
