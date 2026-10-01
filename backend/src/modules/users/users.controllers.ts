import type { Request, Response } from "express";
import { searchUsers } from "@/database/queries/user.queries";

const SENSITIVE_FIELDS = [
  "email",
  "emailVerified",
  "banned",
  "banReason",
  "banExpires",
];

function stripSensitiveFields(
  item: Record<string, unknown>,
): Record<string, unknown> {
  const stripped: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(item)) {
    if (!SENSITIVE_FIELDS.includes(key)) {
      stripped[key] = value;
    }
  }
  return stripped;
}

async function getUsers(req: Request, res: Response) {
  const { page, pageSize, by, dir, ...filters } = req.query;
  // Enforce pagination: default page=1, pageSize=10, max 50
  const pagination = {
    page: page !== undefined ? Math.max(1, Number(page)) : 1,
    pageSize:
      pageSize !== undefined ? Math.min(50, Math.max(1, Number(pageSize))) : 10,
  };
  const result = await searchUsers({
    filters,
    pagination,
    sort: {
      by: by !== undefined ? String(by) : undefined,
      dir: dir !== undefined ? String(dir) : undefined,
    },
  });

  const isAdmin = req.session?.user?.role === "admin";
  const dataToSend = isAdmin
    ? result.data
    : result.data.map((item) =>
        stripSensitiveFields(item as Record<string, unknown>),
      );

  res.sendSuccess({
    data: dataToSend,
    meta: result.meta,
  });
}

export default {
  getUsers,
};

///////////////////////////////////////////////////////

import { userRepository } from "./users.repository";
import { type Request, type Response } from "express";

async function getUser(req: Request, res: Response) {
  const id = String(req.params.id);
  const user = await userRepository.getById(id);

  if (user) return res.sendSuccess({ data: user });
  else return res.sendError({ code: "USER_NOT_FOUND" });
}

export default {
  getUser,
};
