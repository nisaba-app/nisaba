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
  z.strictObject({
    type: z.literal("chat:mark-read"),
    conversationId: z.number().int().positive(),
  }),
]);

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

function sendToUser(
  userSockets: UserSockets,
  userId: string,
  event: ServerSocketEvent,
) {
  const serialized = JSON.stringify(event);
  for (const socket of userSockets.get(userId) ?? []) {
    if (socket.readyState === WebSocket.OPEN) socket.send(serialized);
  }
}

async function handleMessage(
  ws: WebSocket,
  raw: WebSocket.RawData,
  userId: string,
  subscriptions: Subscriptions,
  userSockets: UserSockets,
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
    userSubscriptions.add(event.conversationId);
    sendEvent(ws, {
      type: "chat:subscribed",
      conversationId: event.conversationId,
    });
    return;
  }

  if (event.type === "chat:unsubscribe") {
    subscriptions.get(ws)?.delete(event.conversationId);
    return;
  }

  if (event.type === "chat:mark-read") {
    let isParticipant = false;
    try {
      isParticipant = await conversationRepository.isParticipant(
        event.conversationId,
        userId,
      );
    } catch (error) {
      console.error("Failed to authorize read marker:", error);
      sendError(ws, "MESSAGE_CREATION_ERROR");
      return;
    }
    if (!isParticipant) {
      sendError(ws, "FORBIDDEN");
      return;
    }

    try {
      const lastReadMessageId = await messagesRepository.latestId(
        event.conversationId,
      );
      await conversationRepository.setLastRead(
        event.conversationId,
        userId,
        lastReadMessageId,
      );
      const readEvent = {
        type: "chat:read" as const,
        conversationId: event.conversationId,
        userId,
        lastReadMessageId,
      };

      sendToUser(userSockets, userId, readEvent);

      const conversation = await conversationRepository.getById(
        event.conversationId,
      );

      const otherId =
        conversation?.userId === userId
          ? conversation.partnerId
          : conversation?.userId;
      if (otherId) sendToUser(userSockets, otherId, readEvent);
    } catch (error) {
      console.error("Failed to persist read marker:", error);
      sendError(ws, "MESSAGE_CREATION_ERROR");
    }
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

  let conversation;
  try {
    conversation = await conversationRepository.getById(event.conversationId);
  } catch (error) {
    console.error("Failed to load conversation participants:", error);
    sendError(ws, "MESSAGE_CREATION_ERROR");
    return;
  }
  if (!conversation) {
    sendError(ws, "CONVERSATION_NOT_FOUND");
    return;
  }
  if (conversation.userId !== userId && conversation.partnerId !== userId) {
    subscriptions.get(ws)?.delete(event.conversationId);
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
  for (const participantId of [conversation.userId, conversation.partnerId]) {
    if (!participantId) continue;
    sendToUser(userSockets, participantId, messageEvent);
  }
}

export function attachChatHandlers(wssChat: WebSocketServer) {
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
        .then(() => handleMessage(ws, raw, userId, subscriptions, userSockets))
        .catch((error) => {
          console.error("Failed to process WebSocket message:", error);
          sendError(ws, "INVALID_BODY");
        });
      messageQueues.set(ws, current);
    });

    ws.on("close", () => {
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
