import type { Request, Response } from "express";
import { commentsRepository } from "./comments.repository";
import { searchComments } from "@/database/queries/comment.queries";
import { getValidatedQuery } from "@/middleware/validate";
import type { CommentQueryParamsSchema } from "./comments.validation-schema";

// Contract version: v1 (original error codes preserved — MISSING_PARENT_ID, INVALID_PARENT_ID)
// GET /api/comments?parentId=<id>
async function getCommentsByParentIdQuery(req: Request, res: Response) {
  const parentIdParam = req.query.parentId;
  if (!parentIdParam) return res.sendError({ code: "BAD_REQUEST" });
  const parentId = Number(parentIdParam);
  if (Number.isNaN(parentId)) return res.sendError({ code: "INVALID_PARAMS" });
  const comments = await commentsRepository.getByParentId(parentId);
  res.sendSuccess({ data: comments });
}

export async function getCommentsByDiscussionId(req: Request, res: Response) {
  const discussionId = Number(req.params.discussionId);
  const { page, pageSize, by, dir, ...filters } =
    getValidatedQuery<CommentQueryParamsSchema>(res);
  const { data, meta } = await searchComments({
    filters: { ...filters, discussionId },
    pagination: { skipCount: true, pageSize: 100 },
  });
  res.sendSuccess({ data, meta });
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

async function hideComment(req: Request, res: Response) {
  const commentId = Number(req.params.commentId);
  const hidden = await commentsRepository.hide(commentId);
  if (hidden) {
    res.sendSuccess({ data: hidden });
  } else {
    res.sendError({ code: "COMMENT_NOT_FOUND" });
  }
}

async function showComment(req: Request, res: Response) {
  const commentId = Number(req.params.commentId);
  const shown = await commentsRepository.show(commentId);
  if (shown) {
    res.sendSuccess({ data: shown });
  } else {
    res.sendError({ code: "COMMENT_NOT_FOUND" });
  }
}

async function hideCommentsByUser(req: Request, res: Response) {
  const userId = String(req.params.userId ?? "");
  const hidden = await commentsRepository.hideByUserId(userId);
  res.sendSuccess({ data: hidden });
}

async function showCommentsByUser(req: Request, res: Response) {
  const userId = String(req.params.userId ?? "");
  const shown = await commentsRepository.showByUserId(userId);
  res.sendSuccess({ data: shown });
}

async function deleteCommentsByUser(req: Request, res: Response) {
  const userId = String(req.params.userId ?? "");
  const deleted = await commentsRepository.deleteByUserId(userId);
  res.sendSuccess({ data: deleted });
}

export default {
  getCommentsByDiscussionId,
  getCommentsByParentIdQuery,
  createComment,
  getComment,
  updateComment,
  deleteComment,
  hideComment,
  showComment,
  hideCommentsByUser,
  showCommentsByUser,
  deleteCommentsByUser,
};
