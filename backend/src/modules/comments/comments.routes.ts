import express, { type Router } from "express";
import commentsController from "./comments.controllers";
import { validateBody } from "@/middleware/validate";
import {
  CommentInsertSchema,
  CommentUpdateSchema,
} from "./comments.validation-schema";
import { isAuthorized, validateSession } from "@/middleware/authorization";

// Nested routes for comments under discussions
const nestedRouter: Router = express.Router({ mergeParams: true });
nestedRouter.get("/", commentsController.getCommentsByDiscussionId);
nestedRouter.use(validateSession);
nestedRouter.post(
  "/",
  validateBody(CommentInsertSchema),
  commentsController.createComment,
);

// Flat routes for individual comments
const resourceRouter: Router = express.Router();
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

export { nestedRouter, resourceRouter };
export default resourceRouter;
