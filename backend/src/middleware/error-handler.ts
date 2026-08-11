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
    return res.status(400).json({
      data: null,
      success: false,
      error: z.treeifyError(err),
    });
  const statusCode = "statusCode" in err ? (err as any).statusCode : 500;
  return res.status(statusCode).json({
    data: null,
    success: false,
    error: err.message,
  });
}
