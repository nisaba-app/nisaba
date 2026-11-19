import express, { type Router } from "express";
import discussionsController from "./discussions.controllers";
import { validateBody, validateQueryParams } from "@/middleware/validate";
import {
  DiscussionInsertSchema,
  DiscussionQueryParamsSchema,
  DiscussionUpdateSchema,
} from "./discussions.validation-schema";
import { isAuthorized, validateSession } from "@/middleware/authorization";
import { nestedRouter as discussionCommentsRouter } from "../comments/comments.routes";

// Book-scoped, needs params.id from /api/books/:id
const nestedRouter: Router = express.Router({ mergeParams: true });
nestedRouter.get(
  "/",
  validateQueryParams(DiscussionQueryParamsSchema),
  discussionsController.getDiscussionsByBookId,
);
nestedRouter.use(validateSession);
nestedRouter.post(
  "/",
  validateSession,
  validateBody(DiscussionInsertSchema),
  discussionsController.createDiscussion,
);

// Flat for individual discussion
const resourceRouter: Router = express.Router();
resourceRouter.get(
  "/",
  validateQueryParams(DiscussionQueryParamsSchema),
  discussionsController.getAllDiscussions,
);
resourceRouter.get("/:discussionId", discussionsController.getDiscussion);
resourceRouter.use("/:discussionId/comments", discussionCommentsRouter);
resourceRouter.use(validateSession);
resourceRouter.patch(
  "/:discussionId",
  isAuthorized("discussion", "update"),
  validateBody(DiscussionUpdateSchema),
  discussionsController.updateDiscussion,
);
resourceRouter.delete(
  "/:discussionId",
  isAuthorized("discussion", "delete"),
  discussionsController.deleteDiscussion,
);

export { nestedRouter, resourceRouter };
export default nestedRouter;
