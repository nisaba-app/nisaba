"use client";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/fetch";
import type { Conversations } from "@ft/shared/schema";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";

type User = {
  name: string;
  image: string;
};

export default function UserProfile() {
  const params = useParams();
  const id = params.id;
  const rawId = String(id);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>("UNKNOWN");
  const [user, setUser] = useState<User[]>([]);
  const router = useRouter();
  const { data: session } = authClient.useSession();
  async function getUser(id: string) {
    setError("");
    setErrorCode("UNKNOWN");
    const res = await apiFetch<User>(`users/${id}`);
    if (!res?.success) {
      setError(res?.error?.message ?? "");
      setErrorCode(res?.error?.code ?? "UNKNOWN");
    } else {
      setUser(res.data);
      console.log(res.data);
      setError("");
      setErrorCode(null);
    }
  }

  async function createConversation(rawId: string) {
    const res = await apiFetch<Conversations>(`conversations`, {
      options: {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ partnerId: rawId }),
        headers: { "Content-Type": "application/json" },
      },
    });

    if (res.success) {
      const conversationId = res.data?.id;
      router.push(`/chat/${conversationId}`);
    }
  }

  useEffect(() => {
    if (!rawId || rawId === "undefined") return;
    getUser(rawId);
  }, [rawId]);

  if (errorCode === "USER_NOT_FOUND") return <p>User not found</p>;

  return (
    <div className="max-w-5xl m-auto flex flex-col">
      <Card>
        <h1 className="flex justify-center w-full">{user.name}</h1>
        <div className="flex flex-row justify-evenly mx-50">
          <Avatar className="w-40 h-40">
            <AvatarImage src={user.image}></AvatarImage>
          </Avatar>
          <div className="mx-20">
            {session && (
              <Button
                variant="secondary"
                onClick={() => createConversation(rawId)}
              >
                create conversation
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
