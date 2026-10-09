// -----------------------------------------------------------------------------
// Server Entry Point
//
// Starts the HTTP server by importing the configured Express app and listening
// on the port defined by the PORT environment variable (defaults to 3001).
//
// This is the file run by:
//   npm run dev    → tsx watch ./src/modules/main.ts
//   npm start      → tsx ./src/modules/main.ts
//
// The process exits with code 1 if the server fails to start (e.g., port
// already in use).
// -----------------------------------------------------------------------------

import app from "./app";
import { main as seedUsers } from "../../scripts/seed-users";
import { main as seedDomains } from "../../scripts/seed-domains";
import WebSocket, { WebSocketServer } from "ws";
import { createServer } from "http";
import type { IncomingMessage } from "http";
import type { Duplex } from "stream";
import type { Request, Response } from "express";
import { conversationRepository } from "./chat/conversation.repository";
import { auth } from "@/lib/auth";
import { fromNodeHeaders } from "better-auth/node";
import { attachChatHandlers } from "./chat/chat.ws";

const PORT = Number(process.env.PORT || 3001);
const server = createServer(app);
const wssChat = new WebSocketServer({ noServer: true });

async function runStartupSeeds() {
  try {
    await seedDomains();
  } catch (err) {
    console.error("Domain seed error:", err);
  }

  if (process.env.NODE_ENV === "development") {
    try {
      await seedUsers();
    } catch (err) {
      console.error("User seed error:", err);
    }
  }
}

attachChatHandlers(wssChat);

app.get("/chat", (req: Request, res: Response) => {
  res.send("WebSocket running...");
});

app.post("/send", (req: Request, res: Response) => {
  const message = req.body?.message;
  wssChat.clients.forEach((client: WebSocket) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
  res.sendStatus(200);
});

// Kept out of the "upgrade" emitter for the same reason as the chat message
// handler: http does not observe the returned promise, so a rejected auth or
// repository call would become an unhandled rejection. Destroying the socket
// in the catch prevents leaking a half-authenticated connection.
server.on("upgrade", (request, socket, head) => {
  void handleUpgrade(request, socket, head);
});

async function handleUpgrade(
  request: IncomingMessage,
  socket: Duplex,
  head: Buffer,
) {
  const url = new URL(request.url ?? "/", "wss://base.url");

  if (url.pathname !== "/ws/chat") {
    socket.destroy();
    return;
  }

  try {
    const session = await auth.api
      .getSession({
        headers: fromNodeHeaders(request.headers),
      })
      .catch(() => null);
    if (!session) {
      socket.destroy();
      return;
    }

    const conversationId = Number(url.searchParams.get("conversationId"));
    if (!Number.isInteger(conversationId)) {
      socket.destroy();
      return;
    }
    const ok = await conversationRepository.isParticipant(
      conversationId,
      session.user.id,
    );
    if (!ok) {
      socket.destroy();
      return;
    }
    wssChat.handleUpgrade(request, socket, head, (ws) => {
      (ws as any).data = { userId: session.user.id, conversationId };
      wssChat.emit("connection", ws, request);
    });
  } catch (err) {
    console.error("Websocket upgrade failed:", err);
    socket.destroy();
  }
}

server
  .listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
    // Seeding is best-effort startup work: both calls already handle their own
    // errors, so the rejection cannot escape, but the async callback must not be
    // passed straight to listen() where net.Server would ignore its promise.
    void runStartupSeeds();
  })
  .on("error", (err) => {
    console.error("Server failed to start:", err.message);
    process.exit(1);
  });
