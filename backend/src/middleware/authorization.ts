import type { NextFunction, Request, Response } from "express";
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";
import {
  type Action,
  type BaseAction,
  type Resource,
  type Roles,
} from "@/config";
import { commentsRepository } from "@/modules/comments/comments.repository";
import { discussionsRepository } from "@/modules/discussions/discussions.repository";
import { ratingsRepository } from "@/modules/ratings/ratings.repository";

// Get user session from Better Auth api and attach it to `req.session`
// Send 401 Authentication Required error response if invalid or no session
export async function validateSession(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
  if (!session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  req.session = session;
  return next();
}

export async function optionalSession(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
  if (session) req.session = session;
  return next();
}

// Ask whether or not a certain role is able to perform an action over a resource
async function hasPermission(
  role: Roles,
  resource: Resource,
  action: BaseAction,
) {
  const result = await auth.api.userHasPermission({
    body: {
      role,
      permissions: { [resource]: [action] },
    },
  });
  return result.success;
}

// This object links resource names with their respective database repositories
const repositories: Record<Resource, any> = {
  comment: commentsRepository,
  discussion: discussionsRepository,
  rating: ratingsRepository,
  avatar: null,
};

// Return `true` if passed `userId` is the owner of the resource
async function checkOwnership(
  userId: string,
  resourceId: string | string[] | undefined,
  resource: Resource,
) {
  if (!resourceId) return false;
  try {
    const row = await repositories[resource].getById(Number(resourceId));
    if (row.userId == userId || row.id == userId) return true;
  } catch (error) {
    return false;
  }
  return false;
}

// Ask whether or not the logged user is able to perform an action over a resource
// Send 403 Forbidden error response if not
export function isAuthorized(resource: Resource, action: BaseAction) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
    const { user } = req.session;

    const hasAnyPermission = await hasPermission(
      user.role as Roles,
      resource,
      action,
    );
    if (hasAnyPermission) {
      return next();
    }

    const hasOwnPermission = await hasPermission(
      user.role as Roles,
      resource,
      `${action}:own` as Action,
    );
    // Check if user is trying to perform an action over the user itself
    if (hasOwnPermission && req.params.userId == user.id) {
      return next();
    }
    // Check if user owns the resource
    if (hasOwnPermission) {
      const id = req.params[`${resource}Id`] ?? req.params.id;
      if (await checkOwnership(user.id, id, resource)) return next();
    }

    return res.sendError({ code: "FORBIDDEN" });
  };
}

// Ask whether or not the logged user is admin
// Send 403 Forbidden error response if not
export async function adminOnly(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  if (req.session.user.role != "admin") res.sendError({ code: "FORBIDDEN" });
  return next();
}
