import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";

export function validate<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(422).json({
        error: {
          success: false,
          code: "VALIDATION_FAILED",
          message: "Request validation failed",
          details: result.error,
        },
      });
    }
    next();
  };
}
