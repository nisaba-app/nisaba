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
      const parsed = MessageInsertSchema.safeParse(JSON.parse(raw.toString()));
      const { text } = parsed.data;
      if (!parsed.success) {
        ws.send(JSON.stringify({ type: "error", code: "INVALID_BODY" }));
        messagesRepository.insert({ conversationId, senderId: userId, text });
        return;
      }
    });

    ws.on("close", () => {
      console.log("Client disconnected");
    });

    ws.on("error", (error: Error) => {
      console.error("Websocket error: ", error);
    });
  });
}
