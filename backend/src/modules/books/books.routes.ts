// -----------------------------------------------------------------------------
// Book API routes.
// POST /import is handled by the import sub-module (mounted via compose).
// Other routes are public CRUD endpoints.
// -----------------------------------------------------------------------------

import express, { type Request, type Response, type Router } from "express";
import booksController from "./books.controllers";
import importRouter from "./import/import.routes";
import { validateSession } from "../../middleware/authorization";

const router: Router = express.Router();

// Core CRUD routes (public or session-protected via validateSession below)

// GET methods don't require session validation

// TODO: Limit with pagination getAllBooks
router.get("/", booksController.getAllBooks);

router.get("/:id", booksController.getBook);

// POST, DELETE and PUT methods require session validation

router.use(validateSession);

router.post("/", booksController.createBook);

router.delete("/:id", booksController.deleteBook);

router.put("/:id", booksController.updateBook);

// Import routes are composed from the import sub-module
// These are mounted under /api/books, so import routes prefix accordingly
router.use("/import", importRouter);

export default router;
