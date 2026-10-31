import * as z from "zod";
import { TITLE_MAX_LENGTH } from "../config";

// Discussion
const discussionSchema = z.object({
  title: z.string().trim().nonempty().max(TITLE_MAX_LENGTH),
  comment: z.string().trim().nonempty(),
});

export const createDiscussionSchema = discussionSchema;
//export type CreateDiscussion = z.infer<typeof createDiscussionSchema>;

// Comment
const commentsSchema = z.object({
  content: discussionSchema.shape.comment,
});

export const createCommentSchema = commentsSchema;
//export type CreateComment = z.infer<typeof createCommentSchema>;
