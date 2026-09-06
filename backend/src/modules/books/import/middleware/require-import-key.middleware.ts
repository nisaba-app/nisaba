// -----------------------------------------------------------------------------
// Shared-secret guard for the Gutenberg bulk-import endpoint.
// Fails closed when SEED_API_KEY_FILE is unset; compares the x-import-key header.
// -----------------------------------------------------------------------------

import type { NextFunction, Request, Response } from "express";
import fs from "node:fs";

export function requireImportKey(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const filePath = process.env.SEED_API_KEY_FILE || "/run/secrets/seed_api_key";
  let expected = "";
  if (fs.existsSync(filePath)) {
    try {
      expected = fs.readFileSync(filePath, "utf-8").trim();
    } catch {
      expected = "";
    }
  }
  const provided = req.header("x-import-key");

  if (!expected || provided !== expected) {
    return res.status(403).json({ ok: false, error: "forbidden" });
  }

  next();
}
