import * as z from "zod";

export const commentSchema = z.object({
  content: z.string().trim().nonempty(),
});

export const createCommentSchema = commentSchema;
export const editCommentSchema = commentSchema;

export type CreateComment = z.infer<typeof createCommentSchema>;
export type EditComment = z.infer<typeof editCommentSchema>;
