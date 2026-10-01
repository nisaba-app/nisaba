import type { Request, Response, NextFunction } from "express";
import { conversationRepository } from "../conversation.repository";

export async function isParticipant(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.session) return res.sendError({ code: "AUTHENTICATION_REQUIRED" });
  const me = req.session.user.id;
  const id = Number(req.params.id);
  const conv = await conversationRepository.getById(id);
  if (!conv) return res.sendError({ code: "CONVERSATION_NOT_FOUND" });
  if (conv.userId !== me && conv.partnerId !== me)
    return res.sendError({ code: "FORBIDDEN" });
  return next();
}
