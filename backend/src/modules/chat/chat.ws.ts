import WebSocket, { WebSocketServer } from "ws";
import { MessageInsertSchema } from "./messages.validation-schema";
import { messagesRepository } from "./messages.repository";

function sendError(ws: WebSocket, code: string) {
  if (ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify({ type: "error", code }));
}

// Run the async handler without returning its promise from the event listener.
// The WebSocket emitter does not await or handle listener promises, so errors
// from async work must be caught inside handleMessage to avoid unhandled rejections.
async function handleMessage(
  ws: WebSocket,
  raw: WebSocket.RawData,
  userId: string,
  conversationId: number,
  rooms: Map<number, Set<WebSocket>>,
) {
  let data: unknown;
  try {
    data = JSON.parse(raw.toString());
  } catch {
    sendError(ws, "INVALID_BODY");
    return;
  }
  const parsed = MessageInsertSchema.safeParse(data);
  if (!parsed.success) {
    sendError(ws, "INVALID_BODY");
    return;
  }
  const { text } = parsed.data;
  let saved;
  try {
    saved = await messagesRepository.insert({
      conversationId,
      senderId: userId,
      text,
    });
  } catch (err) {
    console.error("Failed to persist chat message:", err);
    sendError(ws, "MESSAGE_CREATION_ERROR");
    return;
  }
  if (!saved) {
    sendError(ws, "MESSAGE_CREATION_ERROR");
    return;
  }
  const payload = JSON.stringify({ type: "message", data: saved });
  for (const client of rooms.get(conversationId) ?? []) {
    if (client.readyState === WebSocket.OPEN) client.send(payload);
  }
}

export function attachChatHandlers(wssChat: WebSocketServer) {
  const rooms = new Map<number, Set<WebSocket>>();
  wssChat.on("connection", (ws) => {
    const { userId, conversationId } = (ws as any).data;

    if (!rooms.has(conversationId)) rooms.set(conversationId, new Set());
    rooms.get(conversationId)!.add(ws);
    ws.on("message", (raw) => {
      void handleMessage(ws, raw, userId, conversationId, rooms);
    });

    ws.on("close", () => {
      const room = rooms.get(conversationId);
      if (!room) return;
      room.delete(ws);
      if (room.size === 0) rooms.delete(conversationId);
    });

    ws.on("error", (error: Error) => {
      console.error("Websocket error: ", error);
    });
  });
}
