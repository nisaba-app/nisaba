"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bubble, BubbleContent, BubbleGroup } from "@/components/ui/bubble";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/fetch";

type ChatMessage = {
  id: number;
  senderId: string;
  text: string;
  senderName?: string | null;
};

export default function ChatConversation() {
  const params = useParams();
  const rawId = params.id;
  const conversationId = Array.isArray(rawId) ? rawId[0] : rawId;

  const { data: session } = authClient.useSession();
  const myId = session?.user?.id;
  const myName = session?.user?.name ?? null;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const ws = useRef<WebSocket | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!conversationId) return;
    let cancelled = false;

    async function loadHistory() {
      setLoading(true);
      setError(null);
      setErrorCode(null);
      try {
        const res = await apiFetch(`conversations/${conversationId}/messages`, {
          options: { credentials: "include" },
        });
        if (!cancelled) {
          if (res?.success) setMessages(res.data ?? []);
          else {
            setError(res?.error?.message ?? "No se pudo cargar el chat");
            setErrorCode(res?.error?.code ?? "UNKNOWN");
          }
        }
      } catch {
        if (!cancelled) {
          setError("No se pudo cargar el chat");
          setErrorCode("UNKNOWN");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  useEffect(() => {
    if (!conversationId) return;

    if (!conversationId || loading || errorCode) return;
    const socket = new WebSocket(
      `ws://localhost:3001/ws/chat?conversationId=${conversationId}`,
    );
    ws.current = socket;

    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload?.type === "message" && payload?.data) {
          const incoming = payload.data as ChatMessage;
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming],
          );
        }
      } catch {
        // Ignorar mensajes con formato inesperado
      }
    };

    return () => {
      socket.close();
      ws.current = null;
    };
  }, [conversationId, loading, errorCode]);

  function displayName(m: ChatMessage): string {
    if (m.senderName) return m.senderName;
    if (myId && m.senderId === myId && myName) return myName;
    const known = messages.find(
      (other) => other.senderId === m.senderId && other.senderName,
    );
    if (known?.senderName) return known.senderName;
    return m.senderId;
  }

  async function sendMessage(e?: React.FormEvent) {
    e?.preventDefault();
    const text = draft.trim();
    if (!text) return;

    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ text }));
      setDraft("");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:3001/api/conversations/${conversationId}/messages`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        },
      );
      const body = await res.json();
      if (body?.success && body.data) {
        setMessages((prev) => [...prev, body.data as ChatMessage]);
        setDraft("");
      } else {
        setError(body?.error?.message ?? "No se pudo enviar el mensaje");
      }
    } catch {
      setError("No se pudo enviar el mensaje");
    }
  }

  if (
    (!loading && errorCode === "CONVERSATION_NOT_FOUND") ||
    errorCode === "UNKNOWN" ||
    errorCode === "FORBIDDEN"
  )
    return <p>Conversation not found</p>;

  return (
    <div className="mx-auto flex h-[calc(100vh-4rem)] w-full max-w-2xl flex-col gap-4 p-4">
      <div className="flex-1 space-y-2 overflow-y-auto">
        {loading && (
          <p className="text-sm text-muted-foreground">Cargando mensajes…</p>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        {!loading && messages.length === 0 && !error && (
          <p className="text-sm text-muted-foreground">
            Todavía no hay mensajes. ¡Escribe el primero abajo!
          </p>
        )}
        <BubbleGroup>
          {messages.map((m) => {
            const mine = myId ? m.senderId === myId : false;
            return (
              <Bubble
                key={m.id}
                align={mine ? "end" : "start"}
                variant={mine ? "default" : "secondary"}
              >
                <span
                  className={`px-1 text-[11px] font-medium text-muted-foreground ${mine ? "self-end" : "self-start"}`}
                >
                  {mine && myName ? `${myName} (tú)` : displayName(m)}
                </span>
                <BubbleContent>{m.text}</BubbleContent>
              </Bubble>
            );
          })}
        </BubbleGroup>
        <div ref={bottomRef} />
      </div>

      <form onSubmit={sendMessage} className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Escribe un mensaje…"
          autoComplete="off"
        />
        <Button type="submit">Enviar</Button>
      </form>
    </div>
  );
}
