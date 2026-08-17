// -----------------------------------------------------------------------------
// Book API routes.
// POST /import is protected by the shared-secret middleware (seeder only).
// Other routes are public CRUD endpoints (stubs for future expansion).
// -----------------------------------------------------------------------------

import express, { type Request, type Response, type Router } from "express";
import { requireImportKey } from "./middleware/require-import-key.middleware";
import booksController from "./books.controllers";
import {
  BookQueryParamsSchema,
  BookWithAgentFormSchema,
} from "../../validation/books.validationSchema";
import { validate } from "../../middleware/validate";

const router: Router = express.Router();

router.post("/import", requireImportKey, (req: Request, res: Response) =>
  booksController.importPGBooks(req, res),
);

router.get(
  "/",
  validate(BookQueryParamsSchema, "query"),
  booksController.getAllBooks,
);
router.post("/", validate(BookWithAgentFormSchema), booksController.createBook);

router.get("/:id", booksController.getBook);

router.delete("/:id", booksController.deleteBook);

router.put("/:id", booksController.updateBook);

export default router;
