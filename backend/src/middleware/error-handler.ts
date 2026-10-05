import type { NextFunction, Request, Response } from "express";
import { MulterError } from "multer";
import z, { ZodError } from "zod";

// Catch every uncought error
// Send 400 Bad Request error response if error
// is instance of ZodError or MulterError
// Send 500 Internal error response otherwise
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  console.error(err);
  if (err instanceof ZodError)
    return res.sendError({
      code: "VALIDATION_ERROR",
      details: z.treeifyError(err),
    });
  if (err instanceof MulterError) {
    return res.sendError({ code: "BAD_REQUEST", details: err.message });
  }
  return res.sendError({ details: err.message });
}
