import type { NextFunction, Request, Response } from "express";
import z, { type ZodType } from "zod";

// Validate `req.body` against the passed Zod schema
// Send 400 Bad Request error response if validation fails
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

// Validate `req.query` (search parameters) against the passed Zod schema
// Send 400 Bad Request error response if validation fails.
// The parsed (coerced/typed) query is stored on `res.locals.validatedQuery`
// so controllers can read numbers as numbers instead of casting raw
// query strings.
export function validateQueryParams<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      console.error(result.error.issues);
      return res.sendError({
        code: "INVALID_QUERY_PARAMS",
        details: z.treeifyError(result.error),
      });
    }
    res.locals.validatedQuery = result.data;
    next();
  };
}

// Read the query validated by `validateQueryParams`.
export function getValidatedQuery<T>(res: Response): T {
  return res.locals.validatedQuery as T;
}

// Validate `req.params` (URL parameters) against the passed Zod schema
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

// Validate the existence of `req.file` populated by Multer
export function validateFile(req: Request, res: Response, next: NextFunction) {
  if (!req.file) {
    return res.sendError({ code: "MISSING_FILE" });
  }
  next();
}
