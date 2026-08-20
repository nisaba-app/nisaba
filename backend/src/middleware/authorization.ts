import type { NextFunction, Request, Response } from "express";
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";

const PERMISSIONS = {
  user: ["read", "create"],
  admin: ["read", "create", "update", "delete"],
};





//type User = typeof auth.$Infer.Session.user;
//
//export function isAuthorized(user: User, action: string) {
//  return PERMISSIONS[user.role].includes(action);
//}

export async function validateSession(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
  if (!session)
    return res.status(401).json({ error: { message: "Unauthenticated" } });
  req.session = session;
  next();
}

export function isAuthorized(id: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.session)
      return res.status(401).json({ error: { message: "Unauthenticated" } });
    const { user } = req.session;
    if (user.role == "admin") next();
    else if (user.role == "user" && user.id == id) next();
    return res.status(403).json({ error: { message: "Forbidden" } });
  };
}
