// -----------------------------------------------------------------------------
// Book API routes.
// POST /import is protected by the shared-secret middleware (seeder only).
// Other routes are public CRUD endpoints (stubs for future expansion).
// -----------------------------------------------------------------------------

import express, { type Request, type Response, type Router } from "express";
import { requireImportKey } from "./middleware/require-import-key.middleware";
import booksController from "./books.controllers";

const router: Router = express.Router();

router.post("/import", requireImportKey, (req: Request, res: Response) =>
  booksController.importPGBooks(req, res),
);

router.get("/", (req: Request, res: Response) =>
  booksController.getAllBooks(req, res),
);
router.post("/", (req: Request, res: Response) =>
  booksController.createBook(req, res),
);
router.get("/:id", (req: Request, res: Response) =>
  booksController.getBook(req, res),
);
router.delete("/:id", (req: Request, res: Response) =>
  booksController.deleteBook(req, res),
);
router.put("/:id", (req: Request, res: Response) =>
  booksController.updateBook(req, res),
);

export default router;
