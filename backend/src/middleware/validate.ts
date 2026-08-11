import type { NextFunction, Request, Response } from "express";
import { type ZodType } from "zod";

type ValidationSource = "body" | "query" | "params";

export function validate<T>(
  schema: ZodType<T>,
  source: ValidationSource = "body",
) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      res.status(422).json({
        data: null,
        success: false,
        error: result.error.flatten,
      });
    }
    next();
  };
}
