import z from "zod";
import { QueryParamsSchema } from "../common/zod-schemas";
import { DISCUSSION_ORDERS } from "./discussions.constants";

const DiscussionSchema = z.strictObject({
  discussionId: z.coerce.number(),
  parentId: z.coerce.number().optional(),
  title: z.coerce.string(),
  bookId: z.coerce.number(),
  userId: z.string(),
  comment: z.string(),
  createdMinAt: z.date(),
  commentCount: z.number(),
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
  by: z.enum(["createdAt", "commentCount"]).optional(),
  dir: z.enum(["asc", "desc"]).optional(),
  createdAtMin: z.coerce.date().optional(),
  order: z.enum(DISCUSSION_ORDERS).optional(),
  q: z.string().max(255).optional(),
});

export type DiscussionInsertSchema = z.infer<typeof DiscussionInsertSchema>;
export type DiscussionUpdateSchema = z.infer<typeof DiscussionUpdateSchema>;
export type DiscussionQueryParamsSchema = z.infer<
  typeof DiscussionQueryParamsSchema
>;
