// -----------------------------------------------------------------------------
// Book API routes.
// POST /import is handled by the import sub-module (mounted via compose).
// Other routes are public CRUD endpoints.
// -----------------------------------------------------------------------------

import express, { type Request, type Response, type Router } from "express";
import booksController from "./books.controllers";
import importRouter from "./import/import.routes";
import {
  BookQueryParamsSchema,
  BookWithAgentFormSchema,
} from "./books.validationSchema";
import {
  validateBody,
  validateParams,
  validateQueryParams,
} from "../../middleware/validate";
import { validateSession } from "../../middleware/authorization";

const router: Router = express.Router();

// Core CRUD routes (public or session-protected via validateSession below)

// GET methods don't require session validation

router.get(
  "/",
  validateQueryParams(BookQueryParamsSchema),
  booksController.getAllBooks,
);

router.get("/:id", booksController.getBook);

router.use("/import", importRouter);

// POST, DELETE and PUT methods require session validation

router.use(validateSession);

router.post(
  "/",
  validateBody(BookWithAgentFormSchema),
  booksController.createBook,
);

router.delete("/:id", booksController.deleteBook);

router.put("/:id", booksController.updateBook);

export default router;
