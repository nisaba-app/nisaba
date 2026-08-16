import express, { type Request, type Response, type Router } from "express";
import bookControllers from "../controllers/book.controllers.ts";
import { validate } from "../middleware/validate.ts";
import {
  BookWithAgentFormSchema,
  BookQueryParamsSchema,
} from "../validation/books.validationSchema.ts";
import { validateSession } from "../middleware/authorization.ts";

const router: Router = express.Router();

// GET methods don't require session validation

router.get(
  "/",
  validate(BookQueryParamsSchema, "query"),
  bookControllers.getAllBooks,
);

router.get("/:id", bookControllers.getBook);

// POST, DELETE and PUT methods require session validation

router.use(validateSession);

router.post("/", validate(BookWithAgentFormSchema), bookControllers.createBook);

router.delete("/:id", bookControllers.deleteBook);

router.put("/:id", bookControllers.updateBook);

export default router;
