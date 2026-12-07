import express, { type Router } from "express";
import usersController from "./users.controllers";
import { validateQueryParams } from "@/middleware/validate";
import { UsersQueryParamsSchema } from "./users.validation-schema";
import { adminOnly, validateSession } from "@/middleware/authorization";

const router: Router = express.Router();

router.get(
  "/",
  validateQueryParams(UsersQueryParamsSchema),
  usersController.getUsers,
);

router.get("/stats", validateSession, adminOnly, usersController.getStats);

export default router;
