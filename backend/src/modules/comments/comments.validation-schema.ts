import z from "zod";

const CommentSchema = z.strictObject({
  commentId: z.number(),
  userId: z.string(),
  discussionId: z.number(),
  parentId: z.number().optional(),
  content: z.string(),
  status: z.enum(["visible", "hidden", "deleted"]).optional(),
});

export const CommentInsertSchema = CommentSchema.omit({
  commentId: true,
  userId: true,
  discussionId: true,
});

export const CommentUpdateSchema = CommentSchema.pick({
  content: true,
  status: true,
});

export const UserBatchSchema = z.strictObject({
  userId: z.string(),
});

export type CommentInsertSchema = z.infer<typeof CommentInsertSchema>;
export type CommentUpdateSchema = z.infer<typeof CommentUpdateSchema>;
// export type CommentQueryParamsSchema = z.infer<typeof CommentQueryParamsSchema>;
