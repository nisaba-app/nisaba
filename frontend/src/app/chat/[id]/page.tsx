"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Bubble, BubbleContent, BubbleGroup } from "@/components/ui/bubble";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/fetch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CornerDownLeft,
  Send,
  Menu,
  Check,
  CheckCheck,
} from "lucide-react";
import { InputGroupTextarea } from "@/components/ui/input-group";
import type { ChatMessage, ServerSocketEvent } from "@ft/shared";
import { useOnlinePresence } from "@/components/Presence/OnlinePresence";
import { useChatDrawer } from "@/components/Chat/ChatDrawer";

type Conversation = {
  id: number;
  userId: string;
  partnerId: string;
  userName: string | null;
  partnerName: string | null;
  userLastReadMessageId: number;
  partnerLastReadMessageId: number;
};

export default function ChatConversation() {
  const router = useRouter();
  const params = useParams();
  const rawId = params.id;
  const conversationId = Array.isArray(rawId) ? rawId[0] : rawId;
  const conversationIdNumber = Number(conversationId);
  const validConversationId =
    Number.isInteger(conversationIdNumber) && conversationIdNumber > 0;

  const { data: session } = authClient.useSession();
  const myId = session?.user?.id;
  const { socket, onlineUserIds } = useOnlinePresence();
  const { openDrawer } = useChatDrawer();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [subscribed, setSubscribed] = useState(false);
  const [otherLastRead, setOtherLastRead] = useState(0);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!conversationId) return;
    let cancelled = false;

    apiFetch<Conversation>(`conversations/${conversationId}`, {
      options: { credentials: "include" },
    })
      .then((res) => {
        if (!cancelled && res?.success) setConversation(res.data);
      })
      .catch((e) => {
        console.log(e);
      });
    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  useEffect(() => {
    if (!conversation || !myId) return;
    const cursor =
      conversation.userId === myId
        ? conversation.partnerLastReadMessageId
        : conversation.userLastReadMessageId;
    setOtherLastRead((prev) => Math.max(prev, cursor));
  }, [conversation, myId]);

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
        const res = await apiFetch<ChatMessage[]>(
          `conversations/${conversationId}/messages`,
          { options: { credentials: "include" } },
        );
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
    if (!socket || !conversationId || loading || errorCode) {
      setSubscribed(false);
      return;
    }
    const parsedConversationId = Number(conversationId);
    if (!Number.isInteger(parsedConversationId) || parsedConversationId < 1) {
      return;
    }

    setSubscribed(false);
    const subscribe = () => {
      if (socket.readyState !== WebSocket.OPEN) return;
      socket.send(
        JSON.stringify({
          type: "chat:subscribe",
          conversationId: parsedConversationId,
        }),
      );
    };
    const onOpen = () => subscribe();
    const onClose = () => setSubscribed(false);
    const onMessage = (event: MessageEvent<string>) => {
      try {
        const payload = JSON.parse(event.data) as ServerSocketEvent;
        if (
          payload.type === "chat:subscribed" &&
          payload.conversationId === parsedConversationId
        ) {
          setSubscribed(true);
        } else if (
          payload.type === "chat:message" &&
          payload.data.conversationId === parsedConversationId
        ) {
          const incoming = payload.data;
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming],
          );

          if (
            document.visibilityState === "visible" &&
            socket.readyState === WebSocket.OPEN
          ) {
            socket.send(
              JSON.stringify({
                type: "chat:mark-read",
                conversationId: parsedConversationId,
              }),
            );
          }
        } else if (
          payload.type === "chat:read" &&
          payload.conversationId === parsedConversationId &&
          payload.userId !== myId
        ) {
          setOtherLastRead((prev) => Math.max(prev, payload.lastReadMessageId));
        }
      } catch {
        // Ignorar mensajes con formato inesperado
      }
    };

    socket.addEventListener("open", onOpen);
    socket.addEventListener("close", onClose);
    socket.addEventListener("message", onMessage);
    subscribe();

    return () => {
      socket.removeEventListener("open", onOpen);
      socket.removeEventListener("close", onClose);
      socket.removeEventListener("message", onMessage);
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(
          JSON.stringify({
            type: "chat:unsubscribe",
            conversationId: parsedConversationId,
          }),
        );
      }
    };
  }, [socket, conversationId, loading, errorCode, myId]);

  useEffect(() => {
    if (!socket || !validConversationId) return;

    const markRead = () => {
      if (socket.readyState !== WebSocket.OPEN) return;
      socket.send(
        JSON.stringify({
          type: "chat:mark-read",
          conversationId: conversationIdNumber,
        }),
      );
    };

    const onOpen = () => markRead();
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") markRead();
    };

    socket.addEventListener("open", onOpen);
    document.addEventListener("visibilitychange", onVisibilityChange);
    markRead();

    return () => {
      socket.removeEventListener("open", onOpen);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [socket, validConversationId, conversationIdNumber]);

  const otherName = (() => {
    if (conversation && myId) {
      const name =
        conversation.userId === myId
          ? conversation.partnerName
          : conversation.userName;
      if (name) return name;
    }
    const fromOther = messages.find((m) => m.senderId !== myId);
    return fromOther?.senderName ?? "Cargando...";
  })();

  const initials =
    otherName === "Cargando..."
      ? "..."
      : otherName
          .split(" ")
          .map((p) => p[0])
          .slice(0, 2)
          .join("")
          .toUpperCase();
  const partnerId = conversation
    ? conversation.userId === myId
      ? conversation.partnerId
      : conversation.userId
    : null;
  const partnerOnline = partnerId ? onlineUserIds.has(partnerId) : false;

  const groups = useMemo(() => {
    const out: ChatMessage[][] = [];
    for (const m of messages) {
      const last = out[out.length - 1];
      const lastSender = last?.[last.length - 1]?.senderId;
      if (last && lastSender === m.senderId) last.push(m);
      else out.push([m]);
    }
    return out;
  }, [messages]);

  async function sendMessage(e?: React.FormEvent) {
    e?.preventDefault();
    const text = draft.trim();
    if (!text) return;

    const parsedConversationId = Number(conversationId);
    if (socket?.readyState === WebSocket.OPEN) {
      if (!subscribed || !Number.isInteger(parsedConversationId)) {
        setError("Conectando al chat. Inténtalo de nuevo en un momento.");
        return;
      }
      socket.send(
        JSON.stringify({
          type: "chat:send",
          conversationId: parsedConversationId,
          text,
        }),
      );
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

  function handleComposerKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Enter y Ctrl+Enter envían; Shift+Enter deja el salto de línea nativo.
    if (e.key !== "Enter" || e.shiftKey) return;
    e.preventDefault();
    e.currentTarget.form?.requestSubmit();
  }

  if (
    (!loading && errorCode === "CONVERSATION_NOT_FOUND") ||
    errorCode === "UNKNOWN" ||
    errorCode === "FORBIDDEN"
  )
    return <p>Conversation not found</p>;

  return (
    <div className="mx-auto flex h-[calc(100vh-4rem)] w-full max-w-2xl flex-col overflow-hidden rounded-xl border bg-background mt-20">
      <header className="flex h-16 shrink-0 items-center gap-3 border-b px-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={openDrawer}
          aria-label="Abrir conversaciones"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
          aria-label="Volver"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <Avatar className="h-10 w-10">
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-sm font-semibold">{otherName}</p>
          <p className="text-xs text-muted-foreground">
            {partnerOnline ? "en línea" : "desconectado"}
          </p>
        </div>
      </header>

      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {loading && (
          <p className="text-sm text-muted-foreground">Cargando mensajes…</p>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        {!loading && messages.length === 0 && !error && (
          <p className="text-sm text-muted-foreground">
            Todavía no hay mensajes. ¡Escribe el primero abajo!
          </p>
        )}
        <div className="flex flex-col gap-4">
          {groups.map((g, i) => (
            <BubbleGroup key={i} className="gap-1 m-0">
              {g.map((m) => {
                const mine = myId ? m.senderId === myId : false;
                return (
                  <Bubble
                    key={m.id}
                    align={mine ? "end" : "start"}
                    variant={mine ? "default" : "secondary"}
                  >
                    <BubbleContent className="my-0">
                      <span>{m.text}</span>
                      {mine && (
                        <span
                          className="mt-1 flex items-center justify-end"
                          aria-label={
                            otherLastRead >= m.id ? "Visto" : "Enviado"
                          }
                        >
                          {otherLastRead >= m.id ? (
                            <CheckCheck className="h-3.5 w-3.5" />
                          ) : (
                            <Check className="h-3.5 w-3.5" />
                          )}
                        </span>
                      )}
                    </BubbleContent>
                  </Bubble>
                );
              })}
            </BubbleGroup>
          ))}
        </div>
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={sendMessage}
        className="flex shrink-0 items-end gap-2 border-t p-3"
      >
        <InputGroupTextarea
          value={draft}
          id="block-end-textarea"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleComposerKeyDown}
          placeholder="Escribe un mensaje…"
          autoComplete="off"
        />
        <Button
          type="submit"
          variant="default"
          size="xl"
          className="phone:w-11 phone:gap-0 phone:px-0"
          title="Enviar — Enter o Ctrl+Enter. Shift+Enter para salto de línea."
          aria-keyshortcuts="Enter Control+Enter"
        >
          <Send className="size-4 desktop:hidden" />
          <span className="phone:sr-only">Send</span>
          <kbd
            aria-hidden="true"
            className="hidden items-center rounded-[calc(var(--radius)-6px)] border border-primary-foreground/25 bg-primary-foreground/10 p-1 leading-none text-primary-foreground/85 desktop:flex"
          >
            <CornerDownLeft className="size-3.5" />
          </kbd>
        </Button>
      </form>
    </div>
  );
}
