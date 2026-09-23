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
  const ok = await conversationRepository.isParticipant(id, me);
  if (!ok) return res.sendError({ code: "FORBIDDEN" });
  return next();
}
