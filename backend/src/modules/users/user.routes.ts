import express, { Router } from "express";
import { validateParams } from "@/middleware/validate";
import { userSelectSchema } from "./users.validate.schema";
import usersControllers from "./users.controllers";

const router = Router();
router.get("/:id", validateParams(userSelectSchema), usersControllers.getUser);

export default router;
