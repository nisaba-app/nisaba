import WebSocket, { WebSocketServer } from "ws";
import { z } from "zod";
import type { ClientSocketEvent, ServerSocketEvent } from "@ft/shared";
import { conversationRepository } from "./conversation.repository";
import { MessageInsertSchema } from "./messages.validation-schema";
import { messagesRepository } from "./messages.repository";

const ClientSocketEventSchema = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("chat:subscribe"),
    conversationId: z.number().int().positive(),
  }),
  z.strictObject({
    type: z.literal("chat:unsubscribe"),
    conversationId: z.number().int().positive(),
  }),
  z.strictObject({
    type: z.literal("chat:send"),
    conversationId: z.number().int().positive(),
    text: z.string(),
  }),
]);

type Rooms = Map<number, Set<WebSocket>>;
type Subscriptions = Map<WebSocket, Set<number>>;
type UserSockets = Map<string, Set<WebSocket>>;

function sendEvent(ws: WebSocket, event: ServerSocketEvent) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(event));
}

function sendError(ws: WebSocket, code: string) {
  sendEvent(ws, { type: "error", code });
}

function broadcastPresence(userSockets: UserSockets, event: ServerSocketEvent) {
  const serialized = JSON.stringify(event);
  for (const sockets of userSockets.values()) {
    for (const socket of sockets) {
      if (socket.readyState === WebSocket.OPEN) socket.send(serialized);
    }
  }
}

function removeFromRoom(ws: WebSocket, conversationId: number, rooms: Rooms) {
  const room = rooms.get(conversationId);
  if (!room) return;
  room.delete(ws);
  if (room.size === 0) rooms.delete(conversationId);
}

async function handleMessage(
  ws: WebSocket,
  raw: WebSocket.RawData,
  userId: string,
  rooms: Rooms,
  subscriptions: Subscriptions,
) {
  let body: unknown;
  try {
    body = JSON.parse(raw.toString());
  } catch {
    sendError(ws, "INVALID_BODY");
    return;
  }

  const parsedEvent = ClientSocketEventSchema.safeParse(body);
  if (!parsedEvent.success) {
    sendError(ws, "INVALID_BODY");
    return;
  }
  const event: ClientSocketEvent = parsedEvent.data;

  if (event.type === "chat:subscribe") {
    let isParticipant = false;
    try {
      isParticipant = await conversationRepository.isParticipant(
        event.conversationId,
        userId,
      );
    } catch (error) {
      console.error("Failed to authorize chat subscription:", error);
      sendError(ws, "SUBSCRIPTION_ERROR");
      return;
    }
    if (!isParticipant) {
      sendError(ws, "FORBIDDEN");
      return;
    }
    if (ws.readyState !== WebSocket.OPEN) return;

    let userSubscriptions = subscriptions.get(ws);
    if (!userSubscriptions) {
      userSubscriptions = new Set();
      subscriptions.set(ws, userSubscriptions);
    }
    if (userSubscriptions.has(event.conversationId)) {
      sendEvent(ws, {
        type: "chat:subscribed",
        conversationId: event.conversationId,
      });
      return;
    }

    userSubscriptions.add(event.conversationId);
    let room = rooms.get(event.conversationId);
    if (!room) {
      room = new Set();
      rooms.set(event.conversationId, room);
    }
    room.add(ws);
    sendEvent(ws, {
      type: "chat:subscribed",
      conversationId: event.conversationId,
    });
    return;
  }

  if (event.type === "chat:unsubscribe") {
    subscriptions.get(ws)?.delete(event.conversationId);
    removeFromRoom(ws, event.conversationId, rooms);
    return;
  }

  if (!subscriptions.get(ws)?.has(event.conversationId)) {
    sendError(ws, "NOT_SUBSCRIBED");
    return;
  }

  const parsedMessage = MessageInsertSchema.safeParse({ text: event.text });
  if (!parsedMessage.success) {
    sendError(ws, "INVALID_BODY");
    return;
  }

  let isParticipant = false;
  try {
    isParticipant = await conversationRepository.isParticipant(
      event.conversationId,
      userId,
    );
  } catch (error) {
    console.error("Failed to authorize chat message:", error);
    sendError(ws, "MESSAGE_CREATION_ERROR");
    return;
  }
  if (!isParticipant) {
    subscriptions.get(ws)?.delete(event.conversationId);
    removeFromRoom(ws, event.conversationId, rooms);
    sendError(ws, "FORBIDDEN");
    return;
  }

  let saved;
  try {
    saved = await messagesRepository.insert({
      conversationId: event.conversationId,
      senderId: userId,
      text: parsedMessage.data.text,
    });
  } catch (error) {
    console.error("Failed to persist chat message:", error);
    sendError(ws, "MESSAGE_CREATION_ERROR");
    return;
  }
  if (!saved) {
    sendError(ws, "MESSAGE_CREATION_ERROR");
    return;
  }

  const messageEvent: ServerSocketEvent = {
    type: "chat:message",
    data: saved,
  };
  const serialized = JSON.stringify(messageEvent);
  for (const client of rooms.get(event.conversationId) ?? []) {
    if (client.readyState === WebSocket.OPEN) client.send(serialized);
  }
}

export function attachChatHandlers(wssChat: WebSocketServer) {
  const rooms: Rooms = new Map();
  const subscriptions: Subscriptions = new Map();
  const userSockets: UserSockets = new Map();
  const messageQueues = new Map<WebSocket, Promise<void>>();

  wssChat.on("connection", (ws) => {
    const { userId } = (ws as any).data as { userId: string };
    let sockets = userSockets.get(userId);
    const wasOffline = !sockets || sockets.size === 0;
    if (!sockets) {
      sockets = new Set();
      userSockets.set(userId, sockets);
    }
    sockets.add(ws);
    subscriptions.set(ws, new Set());

    sendEvent(ws, {
      type: "presence:snapshot",
      userIds: [...userSockets.keys()],
    });
    if (wasOffline) {
      broadcastPresence(userSockets, {
        type: "presence:update",
        userId,
        online: true,
      });
    }

    ws.on("message", (raw) => {
      const previous = messageQueues.get(ws) ?? Promise.resolve();
      const current = previous
        .then(() => handleMessage(ws, raw, userId, rooms, subscriptions))
        .catch((error) => {
          console.error("Failed to process WebSocket message:", error);
          sendError(ws, "INVALID_BODY");
        });
      messageQueues.set(ws, current);
    });

    ws.on("close", () => {
      for (const conversationId of subscriptions.get(ws) ?? []) {
        removeFromRoom(ws, conversationId, rooms);
      }
      subscriptions.delete(ws);
      messageQueues.delete(ws);

      const userConnections = userSockets.get(userId);
      userConnections?.delete(ws);
      if (userConnections?.size === 0) {
        userSockets.delete(userId);
        broadcastPresence(userSockets, {
          type: "presence:update",
          userId,
          online: false,
        });
      }
    });

    ws.on("error", (error: Error) => {
      console.error("Websocket error:", error);
    });
  });
}
