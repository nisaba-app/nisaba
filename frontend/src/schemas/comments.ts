import { apiPostFetch } from "@/lib/fetch";
import * as z from "zod";

const commentsSchema = z.object({
  content: z.string().trim().nonempty(),
});

export const createCommentSchema = commentsSchema;

export type CreateComment = z.infer<typeof createCommentSchema>;

export async function createComment(
  discussionId: string | number,
  parentId: string | number,
  body: CreateComment,
) {
  return await apiPostFetch(`discussions/${discussionId}/comments`, {
    parentId,
    ...body,
  });
}
