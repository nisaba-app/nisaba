// -----------------------------------------------------------------------------
// Agent Routes
//
// Express router defining agent endpoints (GET, POST, PATCH, DELETE).
// Applies validation middleware using schemas from agents.validation-schema.
// -----------------------------------------------------------------------------
import express, { type Router } from "express";
import agentsControllers from "./agents.controllers";
import { agentsRepository } from "./agents.repository";
import { createCachedImageHandler } from "@/lib/images/cached-image-handler";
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
import { IdParamSchema } from "../common/zod-schemas";

const router: Router = express.Router();

const getAgentImage = createCachedImageHandler({
  kind: "agentImage",
  findById: (id) => agentsRepository.getById(id),
  getSourceUrl: (agent) => agent.image,
  notFoundCode: "AGENT_NOT_FOUND",
  missingImageDetails: "This agent has no available image",
});

router.get("/:id/image", validateParams(IdParamSchema), getAgentImage);

router.get(
  "/:id",
  validateParams(IdParamSchema),
  agentsControllers.getAgentById,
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
  validateParams(IdParamSchema),
  agentsControllers.deleteAgent,
);

router.patch(
  "/:id",
  validateParams(IdParamSchema),
  validateBody(AgentUpdateSchema),
  agentsControllers.updateAgent,
);

export default router;
