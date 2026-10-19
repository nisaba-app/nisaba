import express, { Router } from "express";
import { validateParams } from "@/middleware/validate";
import { userSelectSchema } from "./users.validate.schema";
import usersControllers from "./users.controllers";
import discussionsControllers from "../discussions/discussions.controllers";
import favouritesControllers from "../favourites/favourites.controllers";
import { IdParamSchema, UserIdParamSchema } from "../common/zod-schemas";

const router = Router();
router.get("/:id", validateParams(userSelectSchema), usersControllers.getUser);
router.get("/:userId/discussions", discussionsControllers.getByUserId);
router.get(
  "/:userId/favourites",
  validateParams(UserIdParamSchema),
  favouritesControllers.getFavouritesByUserId,
);

export default router;
