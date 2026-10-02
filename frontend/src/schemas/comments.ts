import { apiPostFetch } from "@/lib/fetch";
import type { Comment } from "@/types";
import * as z from "zod";

export type ThreadedComment = { comment: Comment; depth: number};

export function flattenThread(comments: Comment[]): ThreadedComment[] {
  const ids = new Set(comments.map((c) => c.id));
  const childrenOf = new Map<string | null, Comment[]>();

  for (const c of comments) {
    const key = c.parentId && ids.has(c.parentId) ? c.parentId : null;
    const siblings = childrenOf.get(key) ?? [];
    siblings.push(c);
    childrenOf.set(key, siblings);
  }

  const result: ThreadedComment[] = [];

  function visit(parentId: string | null, depth: number) {
    for (const c of childrenOf.get(parentId) ?? []) {
      result.push({ comment: c, depth});
      visit(c.id, depth + 1);
    }
  }

  visit(null, 0);
  return result;
}


const commentsSchema = z.object({
  content: z.string().trim().nonempty(),
});

export const createCommentSchema = commentsSchema;

export type CreateComment = z.infer<typeof createCommentSchema>;

export async function createComment(
  discussionId: string | number,
  parentId: string | null,
  body: CreateComment,
) {
  return await apiPostFetch(`discussions/${discussionId}/comments`, {
    parentId,
    ...body,
  });
}
