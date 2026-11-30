import * as z from "zod";
import { commentSchema } from "./comments";

const discussionSchema = z.object({
  title: z.string().trim().nonempty().max(255),
  comment: commentSchema.shape.content,
});

export const createDiscussionSchema = discussionSchema;
export const editDiscussionSchema = discussionSchema.pick({ title: true });

export type CreateDiscussion = z.infer<typeof createDiscussionSchema>;
export type EditDiscussion = z.infer<typeof editDiscussionSchema>;
