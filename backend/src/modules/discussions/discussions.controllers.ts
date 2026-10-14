import type { Request, Response } from "express";
import { discussionsRepository } from "./discussions.repository";
import { searchComments } from "@/database/queries/comment.queries";
import { searchDiscussions } from "@/database/queries/discussion.queries";

async function getDiscussion(req: Request, res: Response) {
  const discussionId = Number(req.params.discussionId);
  const discussion = await discussionsRepository.getById(discussionId);
  if (discussion) {
    const { data: comments } = await searchComments({
      filters: { discussionId },
      pagination: { skipCount: true, pageSize: 100 },
    });
    res.sendSuccess({ data: { ...discussion, comments } });
  } else {
    res.sendError({ code: "DISCUSSION_NOT_FOUND" });
  }
}

async function getDiscussionsByBookId(req: Request, res: Response) {
  const bookId = Number(req.params.id);
  const { page, pageSize, by, dir, ...filters } = req.query;
  const DISCUSSION_PAGE_SIZE = 5;
  const { data, meta } = await searchDiscussions({
    filters: { ...filters, bookId },
    pagination: {
      page: page !== undefined ? Number(page) : undefined,
      pageSize: pageSize != undefined ? Number(pageSize) : DISCUSSION_PAGE_SIZE,
    },
    sort: {
      by: by !== undefined ? String(by) : undefined,
      dir: dir !== undefined ? String(dir) : undefined,
    },
  });
  res.sendSuccess({ data, meta });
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

async function getByUserId(req: Request, res: Response) {
  const userId = String(req.params.userId);
  const discussion = await discussionsRepository.getByUserId(userId);
  if (discussion) {
    res.sendSuccess({ data: discussion });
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
  getByUserId,
};
