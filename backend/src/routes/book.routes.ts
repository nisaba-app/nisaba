import express, { type Request, type Response, type Router } from "express";
import bookControllers from "../controllers/book.controllers.ts";
import { validate } from "../middleware/validate.ts";
import { BookFormSchema } from "../validation/books.validationSchema.ts";

const router: Router = express.Router();

router.get("/", (req: Request, res: Response) =>
  bookControllers.getAllBooks(req, res),
);

router.post("/", validate(BookFormSchema), (req: Request, res: Response) =>
  bookControllers.createBook(req, res),
);

router.get("/:id", (req: Request, res: Response) =>
  bookControllers.getBook(req, res),
);

router.delete("/:id", (req: Request, res: Response) =>
  bookControllers.deleteBook(req, res),
);

router.put("/:id", (req: Request, res: Response) =>
  bookControllers.updateBook(req, res),
);

export default router;
