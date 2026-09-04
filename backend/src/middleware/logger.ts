import type { Request, Response, NextFunction } from "express";

// Log in console every request's method and route
export async function logger(req: Request, res: Response, next: NextFunction) {
  console.log(req.method, req.originalUrl, req.headers["user-agent"]);
  next();
}
