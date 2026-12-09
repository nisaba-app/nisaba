"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { usePathname } from "next/navigation";

import { ConversationDrawer } from "./ConversationDrawer";
import { useOnlinePresence } from "../Presence/online-presence";
import { authClient } from "@/lib/auth-client";
import type { ServerSocketEvent } from "@ft/shared";
import type { ConversationWithPartner } from "@/types";
import { apiFetch } from "@/lib/fetch";
import { toast } from "../ui/toast";
type ChatDrawerContextValue = {
  openDrawer: () => void;
  closeDrawer: () => void;
  openConversation: (id: number) => void;
  reloadConversations: () => Promise<void>;
  activeConversationId: number | null;
  totalUnread: number;
};

const ChatDrawerContext = createContext<ChatDrawerContextValue>({
  openDrawer: () => {},
  closeDrawer: () => {},
  openConversation: () => {},
  reloadConversations: async () => {},
  activeConversationId: null,
  totalUnread: 0,
});

export function useChatDrawer() {
  return useContext(ChatDrawerContext);
}

export function ChatDrawerProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const myId = session?.user?.id;
  const { socket } = useOnlinePresence();
  const pathname = usePathname();

  const [conversations, setConversations] = useState<ConversationWithPartner[]>(
    [],
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeId, setActiveId] = useState<number | null>(null);
  const activeIdRef = useRef<number | null>(null);
  const conversationRef = useRef(conversations);

  const [lastPathname, setLastPathname] = useState(pathname);
  const [lastUserId, setLastUserId] = useState(myId);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setDrawerOpen(false);
    setActiveId(null);
  }
  if (!isPending && myId !== lastUserId) {
    setLastUserId(myId);
    if (!myId) setConversations([]);
  }

  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    conversationRef.current = conversations;
  }, [conversations]);

  const loadConversations = useCallback(async () => {
    const res = await apiFetch<ConversationWithPartner[]>("conversations", {
      options: { credentials: "include" },
    });
    if (!res.success) return;

    const rows = res.data ?? [];
    setConversations(
      activeIdRef.current === null
        ? rows
        : rows.map((c) =>
            c.id === activeIdRef.current ? { ...c, unreadCount: 0 } : c,
          ),
    );
  }, []);

  useEffect(() => {
    if (isPending || !myId) return;
    void loadConversations();
  }, [isPending, myId, loadConversations]);

  useEffect(() => {
    if (!socket || !myId) return;

    const onMessage = (event: MessageEvent<string>) => {
      let payload: ServerSocketEvent;
      try {
        payload = JSON.parse(event.data) as ServerSocketEvent;
      } catch {
        return;
      }

      if (payload.type === "chat:message") {
        const incoming = payload.data;
        const conversation = conversationRef.current.find(
          (c) => c.id === incoming.conversationId,
        );
        const isMine = incoming.senderId === myId;
        const isOpen = incoming.conversationId === activeId;
        const isVisible = document.visibilityState === "visible";

        if (!isMine && (!isOpen || !isVisible)) {
          const otherName = conversation
            ? conversation.userId === myId
              ? conversation.partnerName
              : conversation.userName
            : null;
          const preview =
            incoming.text.length > 120
              ? `${incoming.text.slice(0, 117)}...`
              : incoming.text;

          toast.add({
            type: "info",
            title: otherName ?? "New Message",
            description: preview,
          });
        }
        setConversations((prev) => {
          const index = prev.findIndex((c) => c.id === incoming.conversationId);
          if (index === -1) return prev;

          const next = [...prev];
          const current = next[index];
          next[index] = {
            ...current,
            lastMessageText: incoming.text,
            lastMessageId: incoming.id,
            lastMessageSenderId: incoming.senderId,
            unreadCount:
              isMine || isOpen ? current.unreadCount : current.unreadCount + 1,
          };
          return next;
        });
      }

      if (payload.type === "chat:read" && payload.userId === myId) {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === payload.conversationId ? { ...c, unreadCount: 0 } : c,
          ),
        );
      }
    };

    socket.addEventListener("message", onMessage);
    return () => socket.removeEventListener("message", onMessage);
  }, [socket, myId, activeId]);

  const openDrawer = useCallback(() => {
    setDrawerOpen(true);
    if (myId) void loadConversations();
  }, [myId, loadConversations]);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const orderedConversations = useMemo(
    () =>
      [...conversations].sort(
        (a, b) => (b.lastMessageId ?? 0) - (a.lastMessageId ?? 0),
      ),
    [conversations],
  );

  const totalUnread = useMemo(
    () => conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [conversations],
  );

  const reloadConversations = useCallback(async () => {
    await loadConversations();
  }, [loadConversations]);

  const openConversation = useCallback((id: number) => {
    setActiveId(id);
    setDrawerOpen(true);
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c)),
    );
  }, []);

  const handleOpenChange = useCallback((open: boolean) => {
    setDrawerOpen(open);
    if (!open) setActiveId(null);
  }, []);

  const backToList = useCallback(() => setActiveId(null), []);

  return (
    <ChatDrawerContext.Provider
      value={{
        openDrawer,
        closeDrawer,
        openConversation,
        reloadConversations,
        activeConversationId: activeId,
        totalUnread,
      }}
    >
      {myId && (
        <ConversationDrawer
          open={drawerOpen}
          onOpenChange={handleOpenChange}
          conversations={orderedConversations}
          activeId={activeId}
          myId={myId}
          totalUnread={totalUnread}
          onSelect={openConversation}
          onBack={backToList}
        />
      )}
      {children}
    </ChatDrawerContext.Provider>
  );
}
