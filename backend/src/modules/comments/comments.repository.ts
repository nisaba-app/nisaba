// -----------------------------------------------------------------------------
// Comment Repository
//
// Repository pattern for comment entities. CRUD and lookup methods are
// implemented explicitly against the comments table. All mutating methods use
// .returning() so the affected row is returned.
//
// Core CRUD:
//   - insert(values)           → create new row, return row
//   - update(id, values)       → update by primary key, return row
//   - getById(id)              → fetch by primary key, return row
//   - upsertById(values)       → insert or update by primary key, return row
//   - deleteComment(id)        → soft delete (status deleted, content [deleted])
//
// Status management (single):
//   - hide(id)                 → set status hidden
//   - show(id)                 → set status visible
// Status management (batch by user):
//   - hideByUserId(userId)     → hide all visible comments for user
//   - showByUserId(userId)     → restore hidden comments for user
//   - deleteByUserId(userId)   → soft delete all comments for user
//
// Hierarchy:
//   - getByParentId(parentId)  → fetch replies to a comment
//
// Read models (search/filter/pagination) live in
// database/queries/comment.queries.ts (searchComments).
// -----------------------------------------------------------------------------
import { db } from "../../database/db";
import { comments } from "@ft/shared/schema";
import type { commentInsert, commentSelect } from "@ft/shared/schema";
import { eq } from "drizzle-orm";

export const commentsRepository = {
  async getById(id: number): Promise<commentSelect | undefined> {
    const [row] = await db
      .select()
      .from(comments)
      .where(eq(comments.id, id))
      .limit(1);
    return row;
  },

  async insert(values: commentInsert): Promise<commentSelect | undefined> {
    const [row] = await db.insert(comments).values(values).returning();
    return row;
  },

  async update(
    id: number,
    values: Partial<Omit<commentInsert, "id">>,
  ): Promise<commentSelect | undefined> {
    const [row] = await db
      .update(comments)
      .set({ ...values, updatedAt: new Date() })
      .where(eq(comments.id, id))
      .returning();
    return row;
  },

  async hide(id: number): Promise<commentSelect | undefined> {
    const [row] = await db
      .update(comments)
      .set({ status: "hidden", updatedAt: new Date() })
      .where(eq(comments.id, id))
      .returning();
    return row;
  },

  async show(id: number): Promise<commentSelect | undefined> {
    const [row] = await db
      .update(comments)
      .set({ status: "visible", updatedAt: new Date() })
      .where(eq(comments.id, id))
      .returning();
    return row;
  },

  async deleteComment(id: number): Promise<commentSelect | undefined> {
    const [row] = await db
      .update(comments)
      .set({
        status: "deleted",
        content: "[deleted]",
        userId: null,
        updatedAt: new Date(),
      })
      .where(eq(comments.id, id))
      .returning();
    return row;
  },

  async hideByUserId(userId: string): Promise<commentSelect[]> {
    const rows = await db
      .update(comments)
      .set({ status: "hidden", updatedAt: new Date() })
      .where(eq(comments.userId, userId))
      .returning();
    return rows;
  },

  async showByUserId(userId: string): Promise<commentSelect[]> {
    const rows = await db
      .update(comments)
      .set({ status: "visible", updatedAt: new Date() })
      .where(eq(comments.userId, userId))
      .returning();
    return rows;
  },

  // Recursive delete for deleted users (permanent content removal).
  async deleteByUserId(userId: string): Promise<commentSelect[]> {
    const rows = await db
      .update(comments)
      .set({
        status: "deleted",
        content: "[deleted]",
        userId: null,
        updatedAt: new Date(),
      })
      .where(eq(comments.userId, userId))
      .returning();
    return rows;
  },

  async upsertById(
    values: commentInsert & { id: number },
  ): Promise<commentSelect | undefined> {
    const [row] = await db
      .insert(comments)
      .values(values)
      .onConflictDoUpdate({
        target: comments.id,
        set: values,
      })
      .returning();
    return row;
  },

  async getByParentId(parentId: number): Promise<commentSelect[]> {
    return db.select().from(comments).where(eq(comments.parentId, parentId));
  },
};
