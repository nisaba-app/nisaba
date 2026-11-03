import * as z from "zod";

const commentSchema = z.object({
  content: z.string().trim().nonempty(),
});

const discussionSchema = z.object({
  title: z.string().trim().nonempty().max(255),
  comment: commentSchema.shape.content,
});

export const createDiscussionSchema = discussionSchema;
export const createCommentSchema = commentSchema;
export const editCommentSchema = commentSchema;

export type CreateDiscussion = z.infer<typeof createDiscussionSchema>;
export type CreateComment = z.infer<typeof createCommentSchema>;
export type EditComment = z.infer<typeof editCommentSchema>;
