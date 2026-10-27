import type { Request, Response } from "express";
import { userRepository } from "./users.repository";
import { searchUsers } from "@/database/queries/user.queries";
import { stripSensitiveFields } from "./user-redaction";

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
