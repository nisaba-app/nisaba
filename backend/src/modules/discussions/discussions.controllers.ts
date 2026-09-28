import type { Request, Response } from "express";
import { discussionsRepository } from "./discussions.repository";
import { commentsRepository } from "../comments/comments.repository";

async function getDiscussion(req: Request, res: Response) {
  const discussionId = Number(req.params.discussionId);
  const discussion = await discussionsRepository.getById(discussionId);
  if (discussion) {
    const comments = await commentsRepository.getByDiscussionId(discussion.id);
    res.sendSuccess({ data: { ...discussion, comments } });
  } else {
    res.sendError({ code: "DISCUSSION_NOT_FOUND" });
  }
}

async function getDiscussionsByBookId(req: Request, res: Response) {
  const { page, pageSize, by, dir, ...filters } = req.query;
  const bookId = Number(req.params.id);
  const discussion = await discussionsRepository.getByBookId(filters);
  res.sendSuccess({ data: discussion });
}

async function createDiscussion(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  const discussion = await discussionsRepository.insertNested({
    bookId: Number(req.params.id),
    userId: req.session.user.id,
    title: req.body.title,
    //...req.body,
    comment: {
      userId: req.session.user.id,
      content: req.body.comment,
      //content: req.body.comment.content,
    },
  });
  if (discussion) {
    res.sendSuccess({ data: discussion, status: 201 });
  } else {
    res.sendError({ code: "DISCUSSION_CREATION_ERROR" });
  }
}

async function deleteDiscussion(req: Request, res: Response) {
  const discussionId = Number(req.params.discussionId);
  const deleted = await discussionsRepository.delete(discussionId);
  if (deleted) {
    res.sendSuccess({ data: deleted });
  } else {
    res.sendError({ code: "DISCUSSION_NOT_FOUND" });
  }
}
async function updateDiscussion(req: Request, res: Response) {
  const discussionId = Number(req.params.discussionId);
  const updated = await discussionsRepository.update(discussionId, req.body);
  if (updated) {
    res.sendSuccess({ data: updated });
  } else {
    res.sendError({ code: "DISCUSSION_NOT_FOUND" });
  }
}

export default {
  //   getAllDiscussions,
  getDiscussionsByBookId,
  getDiscussion,
  createDiscussion,
  deleteDiscussion,
  updateDiscussion,
};
