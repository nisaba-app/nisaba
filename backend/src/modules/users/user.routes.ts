import express, { Router } from "express";
import { validateParams } from "@/middleware/validate";
import { userSelectSchema } from "./users.validate.schema";
import usersControllers from "./users.controllers";
import discussionsControllers from "../discussions/discussions.controllers";
import favouritesControllers from "../favourites/favourites.controllers";
import { UserIdParamSchema } from "../common/zod-schemas";
import { validateSession } from "@/middleware/authorization";
import followersControllers from "../followers/followers.controllers";

const router = Router();
router.get("/:id", validateParams(userSelectSchema), usersControllers.getUser);
router.get("/:userId/discussions", discussionsControllers.getByUserId);
router.get(
  "/:userId/favourites",
  validateParams(UserIdParamSchema),
  favouritesControllers.getFavouritesByUserId,
);
router.get(
  "/:userId/following",
  validateParams(UserIdParamSchema),
  followersControllers.getFollowing,
);
router.get(
  "/:userId/followers",
  validateParams(UserIdParamSchema),
  followersControllers.getFollowers,
);
router.get(
  "/:userId/follow-status",
  validateParams(UserIdParamSchema),
  validateSession,
  followersControllers.getFollowStatus,
);

export default router;
