// -----------------------------------------------------------------------------
// Shared-secret guard for the Gutenberg bulk-import endpoint.
// Fails closed when the secret is unset; compares the x-import-key header.
// -----------------------------------------------------------------------------

import { getSecret } from "@ft/shared/secrets";
import type { NextFunction, Request, Response } from "express";

export function requireImportKey(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const expected = getSecret("SEED_API_KEY");
  const provided = req.header("x-import-key");

  if (!expected || provided !== expected) {
    return res.status(403).json({ ok: false, error: "forbidden" });
  }

  next();
}
