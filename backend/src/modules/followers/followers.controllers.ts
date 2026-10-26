import { type Request, type Response } from "express";
import { FollowersRepository } from "./followers.repository";

async function addFollower(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  const me = req.session.user.id;
  const userId = String(req.params.userId);
  if (userId === me) {
    return res.sendError({
      code: "BAD_REQUEST",
      details: "You cannot follow yourself",
    });
  }
  if (!(await FollowersRepository.userExits(userId)))
    return res.sendError({ code: "USER_NOT_FOUND" });
  const created = await FollowersRepository.addFollow(userId, me);
  res.sendSuccess({
    data: {
      userId,
      following: true,
      alreadyFollowing: !created,
      followersCount: await FollowersRepository.countFollowers(userId),
    },
    status: created ? 201 : 200,
  });
}

async function deleteFollower(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  const me = req.session.user.id;
  const userId = String(req.params.userId);
  const removed = await FollowersRepository.deleteFollow(userId, me);
  res.sendSuccess({
    data: {
      userId,
      following: false,
      alreadyUnfollowed: !removed,
      followersCount: await FollowersRepository.countFollowers(userId),
    },
    status: 200,
  });
}
async function getFollowStatus(req: Request, res: Response) {
  const me = req.session?.user?.id;
  const userId = String(req.params.userId);

  if (!(await FollowersRepository.userExits(userId)))
    return res.sendError({ code: "USER_NOT_FOUND" });
  const [isFollowing, followersCount, followingCount] = await Promise.all([
    me ? FollowersRepository.isFollowing(me, userId) : false,
    FollowersRepository.countFollowers(userId),
    FollowersRepository.countFollowing(userId),
  ]);
  res.sendSuccess({
    data: { userId, isFollowing, followersCount, followingCount },
  });
}
async function getFollowers(req: Request, res: Response) {
  const userId = String(req.params.userId);
  if (!(await FollowersRepository.userExits(userId)))
    return res.sendError({ code: "USER_NOT_FOUND" });
  res.sendSuccess({ data: await FollowersRepository.listFollowers(userId) });
}
async function getFollowing(req: Request, res: Response) {
  const userId = String(req.params.userId);
  if (!(await FollowersRepository.userExits(userId)))
    return res.sendError({ code: "USER_NOT_FOUND" });
  res.sendSuccess({ data: await FollowersRepository.listFollowing(userId) });
}

export default {
  addFollower,
  deleteFollower,
  getFollowStatus,
  getFollowers,
  getFollowing,
};
