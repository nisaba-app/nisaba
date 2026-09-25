import express, { type Router } from "express";
import usersController from "./users.controllers";
import { validateQueryParams } from "@/middleware/validate";
import { UsersQueryParamsSchema } from "./users.validation-schema";

const router: Router = express.Router();

router.get(
  "/",
  validateQueryParams(UsersQueryParamsSchema),
  usersController.getUsers,
);

export default router;
