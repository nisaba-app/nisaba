import z from "zod";
import { QueryParamsSchema } from "../common/zod-schemas";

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

export const CommentQueryParamsSchema = QueryParamsSchema.extend({
  id: z.coerce.number().optional(),
  userId: z.string().optional(),
  discussionId: z.coerce.number().optional(),
  parentId: z.coerce.number().optional(),
  content: z.string().optional(),
  createdAtMin: z.coerce.date().optional(),
  createdAtMax: z.coerce.date().optional(),
  updatedAtMin: z.coerce.date().optional(),
  updatedAtMax: z.coerce.date().optional(),
  users: z.string().optional(),
  agents: z.string().optional(),
  discussion: z.string().optional(),
  book_title: z.string().optional(),
});

export type CommentQueryParamsSchema = z.infer<typeof CommentQueryParamsSchema>;

export type CommentInsertSchema = z.infer<typeof CommentInsertSchema>;
export type CommentUpdateSchema = z.infer<typeof CommentUpdateSchema>;
// export type CommentQueryParamsSchema = z.infer<typeof CommentQueryParamsSchema>;
