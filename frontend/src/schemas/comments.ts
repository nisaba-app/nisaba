import { Comment } from "@ft/shared";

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
