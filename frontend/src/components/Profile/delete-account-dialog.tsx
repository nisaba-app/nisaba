"use client";

import { authClient } from "@/lib/auth-client";
import { Button } from "../ui/button";
import { toast } from "../ui/toast";
import { useRouter } from "next/navigation";

export default function DeleteUserButton() {
  const router = useRouter();
  async function handleDelete() {
    const { data, error } = await authClient.deleteUser();
    if (error)
      toast.add({
        type: "error",
        title: error.statusText,
        description: error.message,
      });
    else {
      toast.add({ type: "data", description: data.message });
      router.refresh();
    }
  }
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground">
        Delete your data (profile, comments, discussions, favourites, messages
        sent and sessions) in a JSON format
      </p>
      <Button variant="outline" className="w-fit" onClick={handleDelete}>
        Delete your profile
      </Button>
    </div>
  );
}
