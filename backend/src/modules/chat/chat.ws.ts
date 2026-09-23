import WebSocket, { WebSocketServer } from "ws";
import { MessageInsertSchema } from "./messages.validation-schema";
import { messagesRepository } from "./messages.repository";

export function attachChatHandlers(wssChat: WebSocketServer) {
  const rooms = new Map<number, Set<WebSocket>>();
  wssChat.on("connection", (ws) => {
    const { userId, conversationId } = (ws as any).data;

    if (!rooms.has(conversationId)) rooms.set(conversationId, new Set());
    rooms.get(conversationId)!.add(ws);
    ws.on("message", async (raw) => {
      let data: unknown;
      try {
        data = JSON.parse(raw.toString());
      } catch {
        ws.send(JSON.stringify({ type: "error", code: "INVALID_BODY" }));
        return;
      }
      const parsed = MessageInsertSchema.safeParse(data);
      if (!parsed.success) {
        ws.send(JSON.stringify({ type: "error", code: "INVALID_BODY" }));
        return;
      }
      const { text } = parsed.data;
      const saved = await messagesRepository.insert({
        conversationId,
        senderId: userId,
        text,
      });
      if (!saved) {
        ws.send(
          JSON.stringify({ type: "error", code: "MESSAGE_CREATION_ERROR" }),
        );
        return;
      }
      const payload = JSON.stringify({ type: "message", data: saved });
      for (const client of rooms.get(conversationId) ?? []) {
        if (client.readyState === WebSocket.OPEN) client.send(payload);
      }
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
