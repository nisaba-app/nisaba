import z from "zod";
import { CommentInsertSchema } from "../comments/comments.validation-schema";

const DiscussionSchema = z.strictObject({
  discussionId: z.number(),
  title: z.string(),
  bookId: z.number(),
  userId: z.string(),
  comment: CommentInsertSchema,
});

export const DiscussionInsertSchema = DiscussionSchema.omit({
  discussionId: true,
  bookId: true,
  userId: true,
});

export const DiscussionUpdateSchema = DiscussionSchema.pick({
  title: true,
});

export type DiscussionInsertSchema = z.infer<typeof DiscussionInsertSchema>;
export type DiscussionUpdateSchema = z.infer<typeof DiscussionUpdateSchema>;
// export type DiscussionQueryParamsSchema = z.infer<typeof DiscussionQueryParamsSchema>;
