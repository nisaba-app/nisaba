import type { Request, Response } from "express";
import { commentsRepository } from "./comments.repository";

async function getCommentsByDiscussionId(req: Request, res: Response) {
  const discussionId = Number(req.params.discussionId);
  const comments = await commentsRepository.getByDiscussionId(discussionId);
  res.sendSuccess({ data: comments });
}

async function createComment(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  const discussionId = Number(req.params.discussionId);
  const parentId = req.body.parentId ?? null;
  const comment = await commentsRepository.insert({
    userId: req.session.user.id,
    ...req.body,
    parentId,
    discussionId,
  });
  if (comment) {
    res.sendSuccess({ data: comment, status: 201 });
  } else {
    res.sendError({ code: "COMMENT_CREATION_ERROR" });
  }
}

async function getComment(req: Request, res: Response) {
  const commentId = Number(req.params.commentId);
  const comment = await commentsRepository.getById(commentId);
  if (comment) {
    res.sendSuccess({ data: comment });
  } else {
    res.sendError({ code: "COMMENT_NOT_FOUND" });
  }
}

async function updateComment(req: Request, res: Response) {
  const commentId = Number(req.params.commentId);
  const updated = await commentsRepository.update(commentId, req.body);
  if (updated) {
    res.sendSuccess({ data: updated });
  } else {
    res.sendError({ code: "COMMENT_UPDATE_ERROR" });
  }
}

async function deleteComment(req: Request, res: Response) {
  const commentId = Number(req.params.commentId);
  const deleted = await commentsRepository.deleteComment(commentId);
  if (deleted) {
    res.sendSuccess({ data: deleted });
  } else {
    res.sendError({ code: "COMMENT_NOT_FOUND" });
  }
}

export default {
  getCommentsByDiscussionId,
  createComment,
  getComment,
  updateComment,
  deleteComment,
};
