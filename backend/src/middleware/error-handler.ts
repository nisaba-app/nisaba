import type { NextFunction, Request, Response } from "express";
import z, { ZodError } from "zod";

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
  return res.sendError({ details: err.message });
}
