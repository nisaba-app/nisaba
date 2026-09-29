"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/fetch";

export default function ConversationsList() {
  type conversationType = { id: number; userId: string; partnerId: string };
  const [conversation, setConversation] = useState<conversationType[]>([]);
  async function getConversations() {
    const response = await apiFetch(`conversations`, {
      options: { credentials: "include" },
    });
    if (response?.success) setConversation(response.data ?? []);
  }

  useEffect(() => {
    getConversations();
  }, []);

  return (
    <ul>
      {conversation.map((c) => {
        return (
          <li key={c.id}>
            <Link href={`/chat/${c.id}`}>{c.id}</Link>
          </li>
        );
      })}
    </ul>
  );
}
