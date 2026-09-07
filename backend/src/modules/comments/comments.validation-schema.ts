import z from "zod";

const CommentSchema = z.strictObject({
  commentId: z.number(),
  userId: z.string(),
  discussionId: z.number(),
  parentId: z.number().optional(),
  content: z.string(),
});

export const CommentInsertSchema = CommentSchema.omit({
  commentId: true,
  userId: true,
  discussionId: true,
});

export const CommentUpdateSchema = CommentSchema.pick({
  content: true,
});

export type CommentInsertSchema = z.infer<typeof CommentInsertSchema>;
export type CommentUpdateSchema = z.infer<typeof CommentUpdateSchema>;
// export type CommentQueryParamsSchema = z.infer<typeof CommentQueryParamsSchema>;
