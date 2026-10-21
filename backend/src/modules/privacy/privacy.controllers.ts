import type { Request, Response } from "express";
import { privacyRepository } from "./privacy.repository";

async function exportMyData(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });

  const userId = req.session.user.id; //usar siempre el id de la sesión.
  if (!req.session?.user)
    return res.sendError({ code: "AUTHENTICATION_REQUIRED" });

  const [
    profile,
    myComments,
    myDiscussions,
    myFavourites,
    myAccounts,
    myMessages,
    mySessions,
  ] = await Promise.all([
    privacyRepository.getProfile(userId),
    privacyRepository.getComments(userId),
    privacyRepository.getDiscussions(userId),
    privacyRepository.getFavourites(userId),
    privacyRepository.getAccounts(userId),
    privacyRepository.getMessages(userId),
    privacyRepository.getSession(userId),
  ]);
  if (!profile) return res.sendError({ code: "USER_NOT_FOUND" });

  const payload = {
    exportedAt: new Date().toISOString(),
    profile,
    comments: myComments,
    discussions: myDiscussions,
    favourites: myFavourites,
    accounts: myAccounts,
    messages: myMessages,
    sessions: mySessions,
  };

  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Content-Disposition", `attachement; filename="my-data.json"`);
  res.send(JSON.stringify(payload, null, 2));
}

export default { exportMyData };
