import { eq, sql } from "drizzle-orm";
import { db } from "../../database/db";
import { comments } from "../../database/schema";
import type { commentInsert, commentSelect } from "../../database/schema";

type CommentId = commentSelect["id"];
type CommentUpdate = Partial<Omit<commentInsert, "id" | "createdAt">>;

// Basic CRUD operations
// =============================================================================

export async function insertComment(
  comment: commentInsert,
): Promise<commentSelect | undefined> {
  const [newComment] = await db
    .insert(comments)
    .values(comment)
    .onConflictDoNothing()
    .returning();

  return newComment;
}

export async function upsertComment(
  comment: commentInsert & { id: CommentId },
): Promise<commentSelect | undefined> {
  const [newComment] = await db
    .insert(comments)
    .values(comment)
    .onConflictDoUpdate({
      target: comments.id,
      set: {
        ...comment,
        updatedAt: sql`NOW()`,
      },
    })
    .returning();

  return newComment;
}

export async function updateComment(
  id: CommentId,
  data: CommentUpdate,
): Promise<commentSelect | undefined> {
  const [updatedComment] = await db
    .update(comments)
    .set({
      ...data,
      updatedAt: sql`NOW()`,
    })
    .where(eq(comments.id, id))
    .returning();

  return updatedComment;
}

export async function deleteComment(
  id: CommentId,
): Promise<commentSelect | undefined> {
  const [delComment] = await db
    .delete(comments)
    .where(eq(comments.id, id))
    .returning();

  return delComment;
}

export async function getComment(
  id: CommentId,
): Promise<commentSelect | undefined> {
  const [comment] = await db
    .select()
    .from(comments)
    .where(eq(comments.id, id))
    .limit(1);

  return comment;
}
