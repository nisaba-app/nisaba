"use client";

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { UserCheck } from "lucide-react";
import { User } from "@/lib/auth-client";

export default function UnbanMenuItem({
  id,
  email,
}: Pick<User, "id" | "email">) {
  const router = useRouter();

  async function handleUnban(userId: string) {
    const { data, error } = await authClient.admin.unbanUser({ userId });
    router.refresh();
    if (error)
      toast.add({
        type: "error",
        title: error.statusText,
        description: error.message,
      });
    else if (data) {
      router.refresh();
      toast.add({
        type: "success",
        title: "Unbanned user",
        description: `User ${email} has been unbanned`,
      });
    }
  }

  return (
    <DropdownMenuItem onClick={() => handleUnban(id)}>
      <UserCheck /> Unban user
    </DropdownMenuItem>
  );
}
