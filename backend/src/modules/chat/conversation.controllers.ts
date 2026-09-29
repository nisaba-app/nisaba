import { conversationRepository } from "./conversation.repository";
import type { Request, Response } from "express";

async function getMeConversations(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  const me = req.session.user.id;
  const conversation = await conversationRepository.listMine(me);
  return res.sendSuccess({ data: conversation });
}

async function findOrCreate(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  const me = req.session.user.id;
  if (me === req.body.partnerId) return res.sendError({ code: "INVALID_BODY" });
  const conversation = await conversationRepository.findOrCreate(me, req.body);
  return res.sendSuccess({ data: conversation, status: 201 });
}

async function getById(req: Request, res: Response) {
  const id = Number(req.params.id);
  const conversation = await conversationRepository.getById(id);
  if (conversation) {
    return res.sendSuccess({ data: conversation });
  } else {
    return res.sendError({ code: "CONVERSATION_NOT_FOUND" });
  }
}

export default {
  getMeConversations,
  findOrCreate,
  getById,
};
