import type { Request, Response } from "express";
import { userRepository } from "./users.repository";
import { searchUsers } from "@/database/queries/user.queries";
import { stripSensitiveFields } from "./user-redaction";
import { getValidatedQuery } from "@/middleware/validate";
import { UsersQueryParamsSchema } from "./users.validation-schema";

async function getUsers(req: Request, res: Response) {
  const { page, pageSize, by, dir, ...filters } =
    getValidatedQuery<UsersQueryParamsSchema>(res);
  // Defaults: page 1, pageSize 10. Allowed ranges by QueryParamsSchema
  const pagination = {
    page: page ?? 1,
    pageSize: pageSize ?? 10,
  };
  const result = await searchUsers({
    filters,
    pagination,
    sort: {
      by: by !== undefined ? String(by) : undefined,
      dir: dir !== undefined ? String(dir) : undefined,
    },
  });

  // Redaction is unconditional. This branch used to exempt admins, but no
  // route mounted session middleware, so `req.session` was always undefined
  // and the exemption was unreachable.
  const dataToSend = result.data.map((item) =>
    stripSensitiveFields(item as Record<string, unknown>),
  );

  res.sendSuccess({
    data: dataToSend,
    meta: result.meta,
  });
}

async function getUser(req: Request, res: Response) {
  const id = String(req.params.id);
  const user = await userRepository.getById(id);

  if (user) return res.sendSuccess({ data: user });
  else return res.sendError({ code: "USER_NOT_FOUND" });
}

async function getStats(req: Request, res: Response) {
  const totalUsers = await userRepository.countUsers();
  const totalAdmins = await userRepository.countAdmins();
  const total = totalUsers + totalAdmins;
  const verified = await userRepository.countVerified();
  const notVerified = total - verified;
  const banned = await userRepository.countBanned();
  return res.sendSuccess({
    data: { total, totalUsers, totalAdmins, verified, notVerified, banned },
  });
}

export default {
  getUsers,
  getUser,
  getStats,
};
