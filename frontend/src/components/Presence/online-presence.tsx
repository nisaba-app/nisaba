"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { authClient } from "@/lib/auth-client";
import type { ServerSocketEvent } from "@ft/shared";

type OnlinePresenceValue = {
  socket: WebSocket | null;
  onlineUserIds: ReadonlySet<string>;
};

const OnlinePresenceContext = createContext<OnlinePresenceValue>({
  socket: null,
  onlineUserIds: new Set(),
});

const EMPTY_ONLINE_USER_IDS: ReadonlySet<string> = new Set();

export function OnlinePresence({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user?.id;
  const [socketState, setSocket] = useState<WebSocket | null>(null);
  const [onlineIdsState, setOnlineUserIds] = useState<ReadonlySet<string>>(
    EMPTY_ONLINE_USER_IDS,
  );
  const socket = userId ? socketState : null;
  const onlineUserIds = userId ? onlineIdsState : EMPTY_ONLINE_USER_IDS;

  useEffect(() => {
    if (isPending || !userId) return;

    let disposed = false;
    let activeSocket: WebSocket | null = null;
    let reconnectTimer: number | undefined;

    const connect = () => {
      if (disposed) return;
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
      activeSocket = ws;
      setOnlineUserIds(EMPTY_ONLINE_USER_IDS);
      setSocket(ws);

      const handleMessage = (message: MessageEvent<string>) => {
        if (disposed) return;
        try {
          const event = JSON.parse(message.data) as ServerSocketEvent;
          if (event.type === "presence:snapshot") {
            setOnlineUserIds(new Set(event.userIds));
          } else if (event.type === "presence:update") {
            setOnlineUserIds((current) => {
              const next = new Set(current);
              if (event.online) next.add(event.userId);
              else next.delete(event.userId);
              return next;
            });
          }
        } catch {
          // Ignore malformed or unrelated WebSocket messages.
        }
      };

      const handleClose = () => {
        if (disposed) return;
        setSocket((current) => (current === ws ? null : current));
        setOnlineUserIds(EMPTY_ONLINE_USER_IDS);
        if (!disposed) reconnectTimer = window.setTimeout(connect, 2000);
      };

      ws.addEventListener("message", handleMessage);
      ws.addEventListener("close", handleClose);
    };

    connect();

    return () => {
      disposed = true;
      if (reconnectTimer !== undefined) window.clearTimeout(reconnectTimer);
      activeSocket?.close();
    };
  }, [isPending, userId]);

  return (
    <OnlinePresenceContext.Provider value={{ socket, onlineUserIds }}>
      {children}
    </OnlinePresenceContext.Provider>
  );
}

export function useOnlinePresence() {
  return useContext(OnlinePresenceContext);
}
