import express, { type Express, type Request, type Response } from "express";
import bookRoutes from "./routes/book.routes";

const app: Express = express();

const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use("/api/books", bookRoutes);

app.get("/", (req: Request, res: Response) => {
  res.json({ message: "Hello world!" });
});

app.get(
  ["/ping", "/ready", "/health", "/healthy", "/status", "/ok"],
  (req: Request, res: Response) => {
    res.sendStatus(200);
  },
);

app
  .listen(PORT, () => console.log(`Server listening on port ${PORT}`))
  .on("error", (err) => {
    throw new Error(err.message);
  });
