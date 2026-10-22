import { validateParams } from "@/middleware/validate";
import { Router } from "express";
import { UserIdParamSchema } from "../common/zod-schemas";
import followersControllers from "./followers.controllers";
import { validateSession } from "@/middleware/authorization";
const router = Router();

router.use(validateSession);

router.post(
  "/:userId",
  validateParams(UserIdParamSchema),
  followersControllers.addFollower,
);

router.delete(
  "/:userId",
  validateParams(UserIdParamSchema),
  followersControllers.deleteFollower,
);

export default router;
