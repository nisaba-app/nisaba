// -----------------------------------------------------------------------------
// Comment Repository
//
// Repository pattern for comment entities using composition with a shared base.
// Core CRUD (insert, update, delete, getById, upsertById) is provided by
// createBaseRepository, imported from @/lib/repository/base.
// Entity-specific methods handle unique key lookups and relations.
//
// Composition structure:
//   1. const base = createBaseRepository(table)  ← Core CRUD
//   2. export const entityRepository = { ...base, ... }  ← + entity methods
//
// Methods provided by base (all use .returning()):
//   - insert(values)           → create new row, return row
//   - update(id, values)       → update by primary key, return row
//   - delete(id)               → delete by primary key, return row
//   - getById(id)              → fetch by primary key, return row
//   - upsertById(values)       → insert or update by primary key, return row
//
// Entity-specific methods (written per-repository):
//   - getByDiscussionId(discussionId)  → fetch comments for a discussion
//   - getByParentId(parentId)          → fetch replies to a comment
// -----------------------------------------------------------------------------
import { db } from "../../database/db";
import { comments } from "../../database/schema";
import type { commentInsert, commentSelect } from "../../database/schema";
import { eq, sql } from "drizzle-orm";
import { createBaseRepository } from "../../lib/repository/base";

type CommentId = commentSelect["id"];
type CommentUpdate = Partial<Omit<commentInsert, "id" | "createdAt">>;

const base = createBaseRepository(comments);

export const commentsRepository = {
  ...base,

  // TODO: change
  async getByUserId(userId: number): Promise<commentSelect[]> {
    const [rows] = await db
      .select()
      .from(comments)
      .where(eq(comments.user_id, userId));
    return rows;
  },

  async getByDiscussionId(discussionId: number): Promise<commentSelect[]> {
    const [rows] = await db
      .select()
      .from(comments)
      .where(eq(comments.discussion_id, discussionId));
    return rows;
  },

  async getByParentId(parentId: number): Promise<commentSelect[]> {
    const [rows] = await db
      .select()
      .from(comments)
      .where(eq(comments.parent_id, parentId));
    return rows;
  },
};
