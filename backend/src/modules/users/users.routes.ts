import express, { type Router } from "express";
import usersController from "./users.controllers";
import { validateQueryParams } from "@/middleware/validate";
import { UsersQueryParamsSchema } from "./users.validation-schema";
import { validateSession } from "@/middleware/authorization";
import { isAuthorized } from "@/middleware/authorization";

// Feature flag: default OFF (FEATURE_USERS_ENABLED must be explicitly set)
function featureFlagUsers(req: express.Request, res: express.Response, next: express.NextFunction) {
  const enabled = process.env.FEATURE_USERS_ENABLED === "true";
  if (!enabled) {
    return res.status(404).json({
      success: false,
      error: { message: "Feature not enabled", code: "FEATURE_DISABLED" },
      data: null,
      meta: null,
    });
  }
  return next();
}

const router: Router = express.Router();

router.get(
  "/",
  featureFlagUsers,
  validateSession,
  isAuthorized("user", "read"),
  validateQueryParams(UsersQueryParamsSchema),
  usersController.getUsers,
);

export default router;
