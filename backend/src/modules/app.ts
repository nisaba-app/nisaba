import express, { type Express, type Request, type Response } from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { auth } from "../lib/auth";
import { errorHandler } from "../middleware/error-handler";
import bookRoutes from "./books/books.routes";

const app: Express = express();

app.use(
  cors({
    origin: "http://localhost:3000",
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
    credentials: true,
    preflightContinue: false,
    optionsSuccessStatus: 204,
  }),
);

// Catch-alls & Parsers
app.all("/api/auth/*splat", toNodeHandler(auth));
app.use(express.json({ limit: "200mb" }));

// Feature-First API Routes
app.use("/api/books", bookRoutes);

// Base Diagnostics
app.get("/", (req: Request, res: Response) => {
  res.json({ message: "Hello world!" });
});

app.get(
  ["/ping", "/ready", "/health", "/healthy", "/status", "/ok"],
  (req: Request, res: Response) => {
    res.sendStatus(200);
  },
);

app.use(errorHandler);

export default app;
