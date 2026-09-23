import { messagesRepository } from "./messages.repository";
import type { Request, Response } from "express";

export async function listMessagesByConversation(req: Request, res: Response) {
  const conversationId = Number(req.params.id);
  const messages = await messagesRepository.listByConversation(conversationId);
  return res.sendSuccess({ data: messages });
}

export async function insertMessages(req: Request, res: Response) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  const message = await messagesRepository.insert({
    conversationId: Number(req.params.id),
    senderId: req.session.user.id,
    ...req.body,
  });
  if (message) return res.sendSuccess({ data: message, status: 201 });
  else res.sendError({ code: "MESSAGE_CREATION_ERROR" });
}

export default {
  listMessagesByConversation,
  insertMessages,
};
