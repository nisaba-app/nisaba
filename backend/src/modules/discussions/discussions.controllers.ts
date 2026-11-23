import type { Request, Response } from "express";
import { discussionsRepository } from "./discussions.repository";
import { searchComments } from "@/database/queries/comment.queries";
import { searchDiscussions } from "@/database/queries/discussion.queries";
import {
  DEFAULT_DISCUSSION_ORDER,
  DISCUSSION_PAGE_SIZE,
  translateDiscussionOrder,
} from "./discussions.constants";
import type { DiscussionQueryParamsSchema } from "./discussions.validation-schema";
import { getValidatedQuery } from "@/middleware/validate";

async function getAllDiscussions(req: Request, res: Response) {
  const { page, pageSize, by, dir, ...filters } =
    getValidatedQuery<DiscussionQueryParamsSchema>(res);
  const { data, meta } = await searchDiscussions({
    filters,
    pagination: { page, pageSize, skipCount: true },
    sort: { by: by ?? "createdAt", dir: dir ?? "desc" },
  });
  res.sendSuccess({ data, meta });
}

async function getDiscussion(req: Request, res: Response) {
  const discussionId = Number(req.params.discussionId);
  const discussion = await discussionsRepository.getById(discussionId);
  if (discussion) {
    const { data: discussionComments } = await searchComments({
      filters: { discussionId },
      pagination: { skipCount: true, pageSize: 100 },
    });
    res.sendSuccess({
      data: {
        ...discussion,
        comments: discussionComments,
      },
    });
  } else {
    res.sendError({ code: "DISCUSSION_NOT_FOUND" });
  }
}

async function getDiscussionsByBookId(req: Request, res: Response) {
  const bookId = Number(req.params.id);
  const { page, pageSize, order, q } =
    getValidatedQuery<DiscussionQueryParamsSchema>(res);

  const { data, meta } = await searchDiscussions({
    filters: {
      bookId,
      ...(q ? { title: q } : {}),
    },
    pagination: {
      page,
      pageSize: pageSize ?? DISCUSSION_PAGE_SIZE,
    },
    sort: translateDiscussionOrder(order ?? DEFAULT_DISCUSSION_ORDER),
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
  getAllDiscussions,
  getDiscussionsByBookId,
  getDiscussion,
  createDiscussion,
  deleteDiscussion,
  updateDiscussion,
  getByUserId,
};
