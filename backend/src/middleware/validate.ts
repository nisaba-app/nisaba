import type { NextFunction, Request, Response } from "express";
import { ZodError, type ZodType } from "zod";

export function validateBody<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body) as Request["body"];
      next();
    } catch (error) {
      if (error instanceof ZodError)
        return res.sendError({
          code: "VALIDATION_ERROR",
          details: error.flatten,
        });
    }
  };
}

export function validateParams<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.params = schema.parse(req.params) as Request["params"];
      next();
    } catch (error) {
      if (error instanceof ZodError)
        return res.sendError({
          code: "VALIDATION_ERROR",
          details: error.flatten,
        });
    }
  };
}

//export async function validateQueryParams<T>(schema: ZodType<T>) {
//  return async (req: Request, res: Response, next: NextFunction) => {
//    try {
//      console.log(req.query);
//      req.query = (await schema.parse(req.query)) as Request["query"];
//      console.log("Query params validation passed!");
//      next();
//    } catch (error) {
//      if (error instanceof ZodError)
//        return res
//          .status(400)
//          .json({ code: "VALIDATION_ERROR", details: error.flatten });
//      /*         return res.sendError({
//          code: "VALIDATION_ERROR",
//          details: error.flatten,
//        }); */
//    }
//  };
//}

export function validateQueryParams<T>(schema: ZodType<T>) {
  console.log("inside validateQueryParams");
  return (req: Request, res: Response, next: NextFunction) => {
    console.log("req.query: ", req.query);
    const result = schema.safeParse(req.query);
    console.log("result: ", result);
    if (!result.success) {
      return res.sendError({
        code: "VALIDATION_ERROR",
        details: result.error.flatten,
      });
      //return res.status(422).json({
      //  data: null,
      //  success: false,
      //  error: result.error.flatten,
      //});
    }
    console.log("Query params validation passed!");
    next();
  };
}

/* type ValidationSource = "body" | "query" | "params";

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
  
*/
