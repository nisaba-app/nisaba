"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Bubble, BubbleContent, BubbleGroup } from "@/components/ui/bubble";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/fetch";
import {
  ArrowLeft,
  CornerDownLeft,
  Send,
  Menu,
  Check,
  CheckCheck,
} from "lucide-react";
import { InputGroupTextarea } from "@/components/ui/input-group";
import Link from "next/link";
import type { ChatMessage, ServerSocketEvent } from "@ft/shared";
import { useOnlinePresence } from "@/components/Presence/OnlinePresence";
import Avatar from "../Avatar/avatar";
import { ChatHeader } from "./ChatHeader";

type Conversation = {
  id: number;
  userId: string;
  partnerId: string;
  userName: string | null;
  userImage: string | null;
  partnerName: string | null;
  partnerImage: string | null;
  userLastReadMessageId: number;
  partnerLastReadMessageId: number;
};

type ChatPanelProps = {
  conversationId: number;
  onBack: () => void;
};

export default function ChatPanel({ conversationId, onBack }: ChatPanelProps) {
  const validConversationId =
    Number.isInteger(conversationId) && conversationId > 0;

  const { data: session } = authClient.useSession();
  const myId = session?.user?.id;
  const { socket, onlineUserIds } = useOnlinePresence();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const subscribedRef = useRef(false);
  const [liveOtherLastRead, setLiveOtherLastRead] = useState(0);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const conversationCursor =
    conversation && myId
      ? conversation.userId === myId
        ? conversation.partnerLastReadMessageId
        : conversation.userLastReadMessageId
      : 0;
  const otherLastRead = Math.max(conversationCursor, liveOtherLastRead);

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
            setError(res?.error?.message ?? "Could not load the chat");
            setErrorCode(res?.error?.code ?? "UNKNOWN");
          }
        }
      } catch {
        if (!cancelled) {
          setError("Could not load the chat");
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
      subscribedRef.current = false;
      return;
    }
    const parsedConversationId = Number(conversationId);
    if (!Number.isInteger(parsedConversationId) || parsedConversationId < 1) {
      subscribedRef.current = false;
      return;
    }

    subscribedRef.current = false;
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
    const onClose = () => {
      subscribedRef.current = false;
    };
    const onMessage = (event: MessageEvent<string>) => {
      try {
        const payload = JSON.parse(event.data) as ServerSocketEvent;
        if (
          payload.type === "chat:subscribed" &&
          payload.conversationId === parsedConversationId
        ) {
          subscribedRef.current = true;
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
          setLiveOtherLastRead((prev) =>
            Math.max(prev, payload.lastReadMessageId),
          );
        }
      } catch {
        // Ignore messages with an unexpected format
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
          conversationId: conversationId,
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
  }, [socket, validConversationId, conversationId]);

  const otherName = (() => {
    if (conversation && myId) {
      const name =
        conversation.userId === myId
          ? conversation.partnerName
          : conversation.userName;
      if (name) return name;
    }
    const fromOther = messages.find((m) => m.senderId !== myId);
    return fromOther?.senderName ?? "Loading...";
  })();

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
      if (!subscribedRef.current || !Number.isInteger(parsedConversationId)) {
        setError("Connecting to the chat. Please try again in a moment.");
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
        setError(body?.error?.message ?? "Could not send the message");
      }
    } catch {
      setError("Could not send the message");
    }
  }

  function handleComposerKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Enter and Ctrl+Enter send; Shift+Enter keeps the native line break.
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

  const otherImage = conversation
    ? conversation.userId === myId
      ? conversation.partnerImage
      : conversation.userImage
    : null;

  const partnerHref = partnerId ? `/users/${partnerId}` : null;
  const partnerIdentity = (
    <>
      <Avatar
        user={{
          id: partnerId ?? undefined,
          name: otherName,
          image: otherImage,
        }}
        size="lg"
        online
        className="shrink-0"
      />
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-sm font-semibold">{otherName}</p>
        <p className="text-xs text-muted-foreground">
          {partnerOnline ? "online" : "offline"}
        </p>
      </div>
    </>
  );

  return (
    <div className="mx-auto flex h-full min-h-0 w-full flex-col overflow-hidden bg-background">
      <ChatHeader
        action={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onBack}
            aria-label="Back"
            className="aspect-square h-full! w-auto! shrink-0 rounded-none p-3 focus-visible:ring-inset focus-visible:ring-offset-0"
          >
            <ArrowLeft className="size-5" />
          </Button>
        }
      >
        {partnerHref ? (
          <Link
            href={partnerHref}
            aria-label={`View ${otherName}'s profile (${partnerOnline ? "online" : "offline"})`}
            className="flex h-full w-full min-w-0 flex-1 items-center gap-3 rounded-sm px-3 outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            {partnerIdentity}
          </Link>
        ) : (
          <div className="flex h-full w-full min-w-0 flex-1 items-center gap-3 px-3">
            {partnerIdentity}
          </div>
        )}
      </ChatHeader>

      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {loading && (
          <p className="text-sm text-muted-foreground">Loading messages…</p>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        {!loading && messages.length === 0 && !error && (
          <p className="text-sm text-muted-foreground">
            No messages yet. Write the first one below!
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
                          aria-label={otherLastRead >= m.id ? "Seen" : "Sent"}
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
          placeholder="Write a message…"
          autoComplete="off"
        />
        <Button
          type="submit"
          variant="default"
          size="xl"
          className="phone:w-11 phone:gap-0 phone:px-0"
          title="Send — Enter or Ctrl+Enter. Shift+Enter for a line break."
          aria-keyshortcuts="Enter Control+Enter"
        >
          <Send className="size-4 desktop:hidden" />
          <span className="phone:sr-only">Send</span>
          <kbd
            aria-hidden="true"
            className="hidden items-center rounded-[calc(var(--radius)-6px)] border border-primary-solid-foreground/25 bg-primary-solid-foreground/10 p-1 leading-none text-primary-solid-foreground/85 desktop:flex"
          >
            <CornerDownLeft className="size-3.5" />
          </kbd>
        </Button>
      </form>
    </div>
  );
}
