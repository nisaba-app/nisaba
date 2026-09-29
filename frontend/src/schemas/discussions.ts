import * as z from "zod";

const discussionSchema = z.object({
  title: z.string().trim().nonempty().max(255),
  comment: z.string().trim().nonempty(),
});

export const createDiscussionSchema = discussionSchema;

export type CreateDiscussion = z.infer<typeof createDiscussionSchema>;
