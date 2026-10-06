import { apiPostFetch } from "@/lib/fetch";
import type { Comment } from "@/types";
import * as z from "zod";

export type CommentNode = { comment: Comment; children: CommentNode[] };

export function buildTree(comments: Comment[]): CommentNode[] {
  const ids = new Set(comments.map((c) => c.id));
  const childrenOf = new Map<number | null, Comment[]>();

  for (const c of comments) {
    const key = c.parentId && ids.has(c.parentId) ? c.parentId : null;
    childrenOf.set(key, [...(childrenOf.get(key) ?? []), c]);
  }

  function build(parentId: number | null): CommentNode[] {
    return (childrenOf.get(parentId) ?? []).map((c) => ({
      comment: c,
      children: build(c.id), // Recursión: los hijos de cada hijo.
    }));
  }

  return build(null);
}

/*export type ThreadedComment = {
  comment: Comment;
  depth: number;
  deleted: boolean;
};

export function keepVisibleThread(
  thread: { comment: Comment; depth: number }[],
) {
  const result: ThreadedComment[] = [];

  thread.forEach(({ comment, depth }, i) => {
    if (comment.status === "visible") {
      result.push({ comment, depth, deleted: false });
      return;
    }

    let hasVisibleDescendant = false;
    for (let j = i + 1; j < thread.length && thread[j].depth > depth; j++) {
      if (thread[j].comment.status === "visible") {
        hasVisibleDescendant = true;
        break;
      }
    }

    if (hasVisibleDescendant) result.push({ comment, depth, deleted: true });
  });

  return result;
}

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
      result.push({ comment: c, depth, deleted: false });
      visit(c.id, depth + 1);
    }
  }
  visit(null, 0);
  return result;
}*/

const commentsSchema = z.object({
  content: z.string().trim().nonempty(),
});

export const createCommentSchema = commentsSchema;

export type CreateComment = z.infer<typeof createCommentSchema>;

export async function createComment(
  discussionId: string | number,
  parentId: number | null | string,
  body: CreateComment,
) {
  return await apiPostFetch(`discussions/${discussionId}/comments`, {
    ...(parentId != null && { parentId }),
    ...body,
  });
}
