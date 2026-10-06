import z from "zod";
import { CommentInsertSchema } from "../comments/comments.validation-schema";

const DiscussionSchema = z.strictObject({
  discussionId: z.number(),
  parentId: z.number().optional(),
  title: z.string(),
  bookId: z.number(),
  userId: z.string(),
  comment: z.string(),
  //comment: CommentInsertSchema,
});

export const DiscussionInsertSchema = DiscussionSchema.pick({
  title: true,
  comment: true,
  parentId: true,
});

export const DiscussionUpdateSchema = DiscussionSchema.pick({
  title: true,
});

export type DiscussionInsertSchema = z.infer<typeof DiscussionInsertSchema>;
export type DiscussionUpdateSchema = z.infer<typeof DiscussionUpdateSchema>;
// export type DiscussionQueryParamsSchema = z.infer<typeof DiscussionQueryParamsSchema>;
