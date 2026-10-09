// -----------------------------------------------------------------------------
// Book import API routes.
// Protected by shared-secret middleware (seeder only).
// -----------------------------------------------------------------------------

import express, { type Request, type Response, type Router } from "express";
import { requireImportKey } from "./middleware/require-import-key.middleware";
import importController from "./import.controller";

const router: Router = express.Router();

router.post("/", requireImportKey, (req: Request, res: Response) =>
  importController.importPGBooks(req, res),
);

export default router;
