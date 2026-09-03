import type { NextFunction, Request, Response } from "express";
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";
import type { Action, BaseAction, Resource } from "@/config/permissions";
import { commentsRepository } from "@/modules/comments/comments.repository";
import { agentsRepository } from "@/modules/agents/agents.repository";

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

async function hasPermission(
  role: "user" | "admin",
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

const repositories: Record<Resource, any> = {
  comment: commentsRepository,
  agent: agentsRepository,
};

async function checkOwnership(
  userId: string,
  resourceId: string | string[] | undefined,
  resource: Resource,
) {
  if (!resourceId) return false;
  try {
    const row = await repositories[resource].getById(Number(resourceId));
    if (row.userId == userId) return true;
  } catch (error) {
    return false;
  }
  return false;
}

export function isAuthorized(resource: Resource, action: BaseAction) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
    const { user } = req.session;

    const hasPermissionAny = await hasPermission(user.role, resource, action);
    if (hasPermissionAny) {
      //req.checkOwnership = false;
      return next();
    }

    const hasPermissionOwn = await hasPermission(
      user.role,
      resource,
      `${action}:own` as Action,
    );
    if (hasPermissionOwn) {
      //req.checkOwnership = true;
      const id = req.params[`${resource}Id`] ?? req.params.id;
      if (await checkOwnership(user.id, id, resource)) return next();
    }

    return res.sendError({ code: "FORBIDDEN" });
  };
}
