import express, { type Express, type Request, type Response } from "express";
import bookRoutes from "./routes/book-routes.ts";

const app: Express = express();

const PORT = process.env.PORT || 3001;

app.use("/api/books", bookRoutes);

app.get("/", (req: Request, res: Response) => {
  res.json({ message: "Hello world!" });
});

app.get("/ping", (req: Request, res: Response) => {
  res.send("OK");
});

app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
