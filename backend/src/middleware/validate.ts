/* import type { NextFunction, Request, Response } from "express";

export function validate<T>(schema: ZodSchema<T>) {
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(422).json({
        error: {
          success: false,
          code: "VALIDATION_FAILED",
          message: "Request validation failed",
          details: result.error.errors,
        },
      });
    }
    next();
  };
}
 */
