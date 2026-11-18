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
import { auth } from "@/lib/auth";
import { fromNodeHeaders } from "better-auth/node";
import { attachChatHandlers } from "./chat/chat.ws";
import { optionalEnv } from "@ft/shared/secrets";

const PORT = Number(optionalEnv("BACKEND_PORT", "3001"));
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

app.get("/", (req: Request, res: Response) => {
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

// http.Server ignores returned promises, so handleUpgrade catches its own errors
// and destroys the socket on failure to prevent leaked connections.
server.on("upgrade", (request, socket, head) => {
  void handleUpgrade(request, socket, head);
});

async function handleUpgrade(
  request: IncomingMessage,
  socket: Duplex,
  head: Buffer,
) {
  const url = new URL(request.url ?? "/", "wss://base.url");

  if (url.pathname !== "/ws") {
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

    wssChat.handleUpgrade(request, socket, head, (ws) => {
      (ws as any).data = { userId: session.user.id };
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
    // Best-effort seeding (runStartupSeeds handles its own errors); keep the
    // listen() callback synchronous since net.Server ignores returned promises.
    void runStartupSeeds();
  })
  .on("error", (err) => {
    console.error("Server failed to start:", err.message);
    process.exit(1);
  });
