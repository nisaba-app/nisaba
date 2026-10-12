"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/fetch";
import type { Conversations } from "@ft/shared/schema";
import { Card, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { authClient } from "@/lib/auth-client";

export default function ConversationsList() {
  type ConversationWithPartner = Conversations & {
    userName: string | null;
    partnerName: string | null;
  };
  const { data: session } = authClient.useSession();
  const myId = session?.user?.id;
  const [conversation, setConversation] = useState<ConversationWithPartner[]>(
    [],
  );
  async function getConversations() {
    const response = await apiFetch<ConversationWithPartner[]>(
      `conversations`,
      {
        options: { credentials: "include" },
      },
    );
    if (response?.success) setConversation(response.data ?? []);
  }

  useEffect(() => {
    getConversations();
  }, []);

  return (
    <ul className="mt-20">
      {conversation.map((c) => {
        const otherName = c.userId === myId ? c.partnerName : c.userName;
        const initials = (otherName ?? "?").slice(0, 2).toUpperCase();
        return (
          <div key={c.id}>
            <Link href={`/chat/${c.id}`}>
              <Card className="flex flex-row hover:bg-gray-200/20 justify-evenly">
                <Avatar className="w-10 h-10">
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <CardTitle>{otherName}</CardTitle>
              </Card>
            </Link>
          </div>
        );
      })}
    </ul>
  );
}
