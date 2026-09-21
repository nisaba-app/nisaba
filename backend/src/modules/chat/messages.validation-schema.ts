import { z } from "zod";

export const MessageInsertSchema = z.strictObject({
  text: z.string().min(1),
});

export type MessageInsertSchema = z.infer<typeof MessageInsertSchema>;
