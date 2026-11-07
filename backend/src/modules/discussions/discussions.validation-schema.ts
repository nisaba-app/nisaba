import z from "zod";
import { QueryParamsSchema } from "../common/zod-schemas";
import { DISCUSSION_ORDERS } from "./discussions.constants";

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

export const DiscussionQueryParamsSchema = QueryParamsSchema.omit({
  by: true,
  dir: true,
}).extend({
  order: z.enum(DISCUSSION_ORDERS).optional(),
  q: z.string().max(255).optional(),
});

export type DiscussionInsertSchema = z.infer<typeof DiscussionInsertSchema>;
export type DiscussionUpdateSchema = z.infer<typeof DiscussionUpdateSchema>;
export type DiscussionQueryParamsSchema = z.infer<
  typeof DiscussionQueryParamsSchema
>;
