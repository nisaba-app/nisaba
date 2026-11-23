// -----------------------------------------------------------------------------
// Book API routes.
// POST /import is handled by the import sub-module (mounted via compose).
// Other routes are public CRUD endpoints.
// -----------------------------------------------------------------------------

import express, { type Router } from "express";
import booksController from "./books.controllers";
import coverController from "./covers/cover.controllers";
import importRouter from "./import/import.routes";
import ratingsRouter from "../ratings/ratings.routes";
import { nestedRouter as bookDiscussionsRouter } from "../discussions/discussions.routes";
import {
  BookQueryParamsSchema,
  BookWithAgentFormSchema,
  FilterQueryParamsSchema,
} from "./books.validation-schema";
import {
  validateBody,
  validateParams,
  validateQueryParams,
} from "../../middleware/validate";
// import { validateSession } from "../../middleware/authorization";
import { IdParamSchema } from "../common/zod-schemas";
import { validateSession } from "@/middleware/authorization";

const router: Router = express.Router();

// Core CRUD routes (public or session-protected via validateSession below)

// GET methods don't require session validation

router.get(
  "/",
  validateQueryParams(BookQueryParamsSchema),
  booksController.getAllBooks,
);

router.get("/filters/domains", booksController.getFilterDomains);
router.get(
  "/filters/genres",
  validateQueryParams(FilterQueryParamsSchema),
  booksController.getFilterGenres,
);
router.get(
  "/filters/topics",
  validateQueryParams(FilterQueryParamsSchema),
  booksController.getFilterTopics,
);

router.get(
  "/:id/cover",
  validateParams(IdParamSchema),
  coverController.getBookCover,
);

router.get("/:id", validateParams(IdParamSchema), booksController.getBook);
//router.get("/:id/discussion/:discId", validateParams(IdParamSchema), booksController.getBook);

router.use("/:id/discussions", bookDiscussionsRouter);
router.use("/:id/ratings", ratingsRouter);
router.use("/import", importRouter);

// POST, DELETE and PATCH methods require session validation
router.use(validateSession);

router.post(
  "/",
  validateBody(BookWithAgentFormSchema),
  booksController.createBook,
);

router.delete(
  "/:id",
  validateParams(IdParamSchema),
  booksController.deleteBook,
);

router.patch("/:id", validateParams(IdParamSchema), booksController.updateBook);

export default router;
