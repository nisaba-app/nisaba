"use client";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/fetch";
import type { Conversations } from "@ft/shared/schema";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, Fragment } from "react";
import Link from "next/link";
type User = {
  name: string;
  image: string;
};

type Dicussion = {
  id: number;
  title: string;
};

export default function UserProfile() {
  const params = useParams();
  const id = params.id;
  const rawId = String(id);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>("UNKNOWN");
  const [user, setUser] = useState<User[]>([]);
  const router = useRouter();
  const [discussions, setDiscussions] = useState<Dicussion[]>([]);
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
      setError("");
      setErrorCode(null);
    }
  }

  async function getDiscussions(id: string) {
    const res = await apiFetch(`users/${id}/discussions`);
    if (!res.success) console.log(res.error.message);
    else setDiscussions(res.data);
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
    getDiscussions(rawId);
  }, [rawId]);

  if (errorCode === "USER_NOT_FOUND") return <p>User not found</p>;

  return (
    <section>
      <Button variant="secondary" onClick={() => createConversation(rawId)}>
        create conversation
      </Button>
    </section>
  );
}
