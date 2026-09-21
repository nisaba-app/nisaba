import express, { type Router } from "express";
import messagesControllers from "./messages.controllers";
import conversationControllers from "./conversation.controllers";
import { validateBody, validateParams } from "@/middleware/validate";
import { ConversationInsertSchema } from "./conversation.validation-schema";
import { MessageInsertSchema } from "./messages.validation-schema";
import { validateSession } from "@/middleware/authorization";
import { IdParamSchema } from "../common/zod-schemas";
import { isParticipant } from "./middleware/is-participant.middleware";

const router: Router = express.Router();

router.use(validateSession);

router.get("/", conversationControllers.getMeConversations);
router.post(
  "/",
  validateBody(ConversationInsertSchema),
  conversationControllers.findOrCreate,
);
router.get(
  "/:id",
  validateParams(IdParamSchema),
  isParticipant,
  conversationControllers.getById,
);

router.get(
  "/:id/messages",
  validateParams(IdParamSchema),
  isParticipant,
  messagesControllers.listMessagesByConversation,
);

router.post(
  "/:id/messages",
  validateParams(IdParamSchema),
  isParticipant,
  validateBody(MessageInsertSchema),
  messagesControllers.insertMessages,
);

export default router;
