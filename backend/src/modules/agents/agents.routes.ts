import express, { type Router } from "express";
import agentsControllers from "./agents.controllers";
import {
  validateBody,
  validateParams,
  validateQueryParams,
} from "@/middleware/validate";
import {
  AgentInsertSchema,
  AgentQueryParamsSchema,
  AgentUpdateSchema,
} from "./agents.validation-schema";

const router: Router = express.Router();

router.get(
  "/:id",
  //validateParams(),
  agentsControllers.getAgent,
);

router.get(
  "/",
  validateQueryParams(AgentQueryParamsSchema),
  agentsControllers.getAllAgents,
);

// POST, DELETE and PATCH methods require session validation
// router.use(validateSession);

router.post(
  "/",
  validateBody(AgentInsertSchema),
  agentsControllers.insertAgent,
);

router.delete(
  "/:id",
  //validateParams(),
  agentsControllers.deleteAgent,
);

router.patch(
  "/:id",
  //validateParams(),
  validateBody(AgentUpdateSchema),
  agentsControllers.updateAgent,
);

export default router;
