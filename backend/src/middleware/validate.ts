import type { NextFunction, Request, Response } from "express";
import z, { type ZodType } from "zod";

// Validates request body against the provided Zod schema
export function validateBody<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.sendError({
        code: "INVALID_BODY",
        details: z.treeifyError(result.error),
      });
    }
    next();
  };
}

// Validates search parameters against the provided Zod schema
export function validateQueryParams<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      return res.sendError({
        code: "INVALID_QUERY_PARAMS",
        details: z.treeifyError(result.error),
      });
    }
    next();
  };
}

// Validates URL parameter against the provided Zod schema
// TO DO: Do we need this validation?
export function validateParams<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      return res.sendError({
        code: "INVALID_PARAMS",
        details: z.treeifyError(result.error),
      });
    }
    next();
  };
}
