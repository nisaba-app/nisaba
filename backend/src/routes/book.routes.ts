import express, { type Request, type Response, type Router } from "express";
import bookControllers from "../controllers/book.controllers.ts";
import { validate } from "../middleware/validate.ts";
import {
  BookWithAgentFormSchema,
  BookQueryParamsSchema,
} from "../validation/books.validationSchema.ts";

const router: Router = express.Router();

router.get(
  "/",
  validate(BookQueryParamsSchema, "query"),
  bookControllers.getAllBooks,
);
//(req: Request, res: Response) => bookControllers.getAllBooks(req, res)

router.post("/", validate(BookWithAgentFormSchema), bookControllers.createBook);
//(req: Request, res: Response) => bookControllers.createBook(req, res)

router.get("/:id", bookControllers.getBook);
//(req: Request, res: Response) => bookControllers.getBook(req, res)

router.delete("/:id", bookControllers.deleteBook);
// (req: Request, res: Response) => bookControllers.deleteBook(req, res)

router.put("/:id", bookControllers.updateBook);
// (req: Request, res: Response) => bookControllers.updateBook(req, res)

export default router;
