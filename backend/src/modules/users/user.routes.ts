import express, { Router } from "express";
import { validateParams } from "@/middleware/validate";
import { userSelectSchema } from "./users.validate.schema";
import usersControllers from "./users.controllers";
import discussionsControllers from "../discussions/discussions.controllers";

const router = Router();
router.get("/:id", validateParams(userSelectSchema), usersControllers.getUser);
router.get("/:userId/discussions", discussionsControllers.getByUserId);

export default router;
