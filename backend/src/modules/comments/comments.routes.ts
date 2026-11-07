import express, { type Router } from "express";
import commentsController from "./comments.controllers";
import { validateBody, validateQueryParams } from "@/middleware/validate";
import {
  CommentInsertSchema,
  CommentQueryParamsSchema,
  CommentUpdateSchema,
} from "./comments.validation-schema";
import { isAuthorized, validateSession } from "@/middleware/authorization";

// Nested routes for comments under discussions
const nestedRouter: Router = express.Router({ mergeParams: true });
nestedRouter.get(
  "/",
  validateQueryParams(CommentQueryParamsSchema),
  commentsController.getCommentsByDiscussionId,
);
nestedRouter.use(validateSession);
nestedRouter.post(
  "/",
  validateBody(CommentInsertSchema),
  commentsController.createComment,
);

// Flat routes for individual comments
const resourceRouter: Router = express.Router();
resourceRouter.get("/", commentsController.getCommentsByParentIdQuery);
resourceRouter.get("/:commentId", commentsController.getComment);
resourceRouter.use(validateSession);
resourceRouter.patch(
  "/:commentId",
  isAuthorized("comment", "update"),
  validateBody(CommentUpdateSchema),
  commentsController.updateComment,
);
resourceRouter.delete(
  "/:commentId",
  isAuthorized("comment", "delete"),
  commentsController.deleteComment,
);
resourceRouter.patch(
  "/:commentId/hide",
  isAuthorized("comment", "update"),
  commentsController.hideComment,
);
resourceRouter.patch(
  "/:commentId/show",
  isAuthorized("comment", "update"),
  commentsController.showComment,
);
resourceRouter.post(
  "/user/:userId/hide",
  isAuthorized("comment", "update"),
  commentsController.hideCommentsByUser,
);
resourceRouter.post(
  "/user/:userId/show",
  isAuthorized("comment", "update"),
  commentsController.showCommentsByUser,
);
resourceRouter.post(
  "/user/:userId/delete",
  isAuthorized("comment", "delete"),
  commentsController.deleteCommentsByUser,
);

export { nestedRouter, resourceRouter };
export default resourceRouter;
