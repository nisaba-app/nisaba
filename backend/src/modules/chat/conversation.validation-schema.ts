import { z } from "zod";

export const ConversationInsertSchema = z.strictObject({
  partnerId: z.string().min(1),
});

export type ConversationInsertSchema = z.infer<typeof ConversationInsertSchema>;
