import express, { type Router } from "express";
import commentsController from "./comments.controllers";

// Nested routes for comments under discussions
const nestedRouter: Router = express.Router({ mergeParams: true });
nestedRouter.get("/", commentsController.getCommentsByDiscussionId);
nestedRouter.post("/", commentsController.createComment);

// Flat routes for individual comments
const resourceRouter: Router = express.Router();
resourceRouter.get("/:commentId", commentsController.getComment);
resourceRouter.put("/:commentId", commentsController.updateComment);
resourceRouter.delete("/:commentId", commentsController.deleteComment);

export { nestedRouter, resourceRouter };
export default resourceRouter;
