"use client";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/fetch";
import type { Conversations } from "@ft/shared/schema";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function UserProfile() {
  const params = useParams();
  const id = params.id;
  const rawId = String(id);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>("UNKNOWN");
  const router = useRouter();

  async function getUser(id: string) {
    setError("");
    setErrorCode("UNKNOWN");
    const res = await apiFetch(`users/${id}`);
    if (!res?.success) {
      setError(res?.error?.message ?? "");
      setErrorCode(res?.error?.code ?? "UNKNOWN");
    } else {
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
    <div className="mt-20">
      <Button variant="secondary" onClick={() => createConversation(rawId)}>
        create conversation
      </Button>
    </div>
  );
}
