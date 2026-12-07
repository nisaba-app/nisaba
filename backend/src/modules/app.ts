// -----------------------------------------------------------------------------
// Express Application
//
// Assembles the Express app with middleware, routes, and error handling.
// This file only creates and configures the app — it does NOT start the
// server. See main.ts for that.
//
// Middleware stack (applied in order):
//   1. CORS                     → allows cross-origin requests from the
//                                  frontend (localhost:3000) with credentials
//   2. better-auth handler      → intercepts all /api/auth/* requests and
//                                  delegates them to better-auth's built-in
//                                  endpoints (sign-up, sign-in, sign-out,
//                                  session, etc.)
//   3. JSON body parser         → parses request bodies (200mb limit)
//   4. Feature routes           → application-specific API endpoints
//   5. Diagnostics              → health-check and root endpoints
//   6. Error handler            → catches and formats unhandled errors
//
// API routes:
//   /api/auth/*                 → better-auth (sign-up, sign-in, sign-out,
//                                  get-session, update-user, etc.)
//   /api/books                  → book CRUD, import and cached covers (books.routes.ts)
//   /api/search                 → search aggregator (search.routes.ts)
//   /                           → hello-world greeting
//   /ping /ready /health ...    → health checks (returns 200)
//
// Notes:
//   - The better-auth handler MUST be registered before the JSON parser so
//     it can manage its own request body parsing for webhook-style endpoints.
//   - The error handler MUST be last to catch errors from all previous
//     middleware and routes.
//   - CORS origins come from APP_URL, BETTER_AUTH_URL, and APP_ALLOWED_ORIGINS.
// -----------------------------------------------------------------------------

import express, { type Express, type Request, type Response } from "express";
import cors from "cors";
import { CORS_OPTIONS } from "@/config";
import { toNodeHandler } from "better-auth/node";
import { auth } from "../lib/auth";
import { errorHandler } from "../middleware/error-handler";
import bookRoutes from "./books/books.routes";
import chatRoutes from "./chat/chat.routes";
import userScopedRoutes from "./users/user-scoped.routes";
import agentRoutes from "./agents/agents.routes";
import usersCollectionRoutes from "./users/users-collection.routes";
import uploadRoutes from "./upload/upload.routes";
import privacyRoutes from "./privacy/privacy.routes";
import followersRoutes from "./followers/followers.routes";
import favouritesRoutes from "./favourites/favourites.routes";

import {
  nestedRouter as discussionCommentRouter,
  resourceRouter as commentResourceRouter,
} from "./comments/comments.routes";
import { resourceRouter as discussionResourceRouter } from "./discussions/discussions.routes";
import searchRoutes from "./search/search.routes";
import { transporter } from "../mail/nodemailer";
import "@/utils/responses";
import { logger } from "@/middleware/logger";
import { privacyRepository } from "./privacy/privacy.repository";

const app: Express = express();
app.disable("x-powered-by");

app.use(cors(CORS_OPTIONS));

// Healthcheck
app.get(
  ["/ping", "/ready", "/health", "/healthy", "/status", "/ok"],
  (req: Request, res: Response) => {
    res.sendSuccess({ data: { message: "Service is healthy!" } });
  },
);

// Catch-alls & Parsers
app.use("/", logger);
app.all("/api/auth/*splat", toNodeHandler(auth));
app.use(express.json({ limit: "200mb" }));

// Feature-First API Routes
app.use("/api/search", searchRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/agents", agentRoutes);
app.use("/api/users", usersCollectionRoutes); // collection: GET /, GET /stats
app.use("/api/upload", uploadRoutes);
app.use("/api/favourites", favouritesRoutes);

// Comments nested under discussions; individual comments flat
app.use("/api/discussions/:discussionId/comments", discussionCommentRouter);
app.use("/api/discussions", discussionResourceRouter);
app.use("/api/comments", commentResourceRouter);

app.use("/api/conversations", chatRoutes);
app.use("/api/users", userScopedRoutes); // per-user: GET /:id, GET /:userId/*
app.use("/api/followers", followersRoutes);
// Base Diagnostics
app.get("/", (req: Request, res: Response) => {
  res.sendSuccess({ data: { message: "Hello world!" } });
});

// Error handler
app.use(errorHandler);

// Download users information.
app.use("/api/me", privacyRoutes);

try {
  await transporter.verify();
  console.log("[✅] Nodemailer is ready to take our messages");
} catch (err) {
  console.error("[❌] Nodemailer is not able to send messages");
}

export default app;
