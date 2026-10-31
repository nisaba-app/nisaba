// -----------------------------------------------------------------------------
// Discussion Repository
//
// Repository pattern for discussion entities. CRUD and lookup methods are
// implemented explicitly against the discussions table. All mutating methods
// use .returning() so the affected row is returned.
//
// Core CRUD (by primary key id):
//   - insert(values)           → create new row, return row
//   - update(id, values)       → update by primary key, return row
//   - delete(id)               → delete by primary key, return row
//   - getById(id)              → fetch by primary key, return row
//   - upsertById(values)       → insert or update by primary key, return row
//
// Entity-specific methods (relations):
//   - getByBookId(bookId)      → fetch discussions for a book
//   - getByUserId(userId)      → fetch discussions by user
// -----------------------------------------------------------------------------
import {
  searchEntities,
  type SearchParams,
} from "@/database/queries/search-engine";
import { db } from "@/database/db";
import { comments, discussions } from "@ft/shared";
import type {
  DiscussionRow,
  CreateDiscussionRow,
  UpdateDiscussionRow,
  CreateDiscussionWithComment,
} from "@ft/shared";
import { eq } from "drizzle-orm";
import { DiscussionEntity } from "@/database/queries/discussion.queries";

export const discussionsRepository = {
  async getById(id: number): Promise<DiscussionRow | undefined> {
    const [row] = await db
      .select()
      .from(discussions)
      .where(eq(discussions.id, id))
      .limit(1);
    return row;
  },

  async insert(
    values: CreateDiscussionRow,
  ): Promise<DiscussionRow | undefined> {
    const [row] = await db.insert(discussions).values(values).returning();
    return row;
  },

  async insertNested(
    data: CreateDiscussionWithComment,
  ): Promise<CreateDiscussionRow | undefined> {
    return await db.transaction(async (tx) => {
      const [discussion] = await tx
        .insert(discussions)
        .values({
          title: data.title,
          bookId: data.bookId,
          userId: data.userId,
        })
        .returning();
      if (!discussion) return undefined;
      await tx.insert(comments).values({
        userId: data.comment.userId,
        discussionId: discussion.id,
        parentId: data.comment.parentId ?? null,
        content: data.comment.content,
      });

      return discussion;
    });
  },

  async update(
    id: number,
    values: UpdateDiscussionRow,
  ): Promise<DiscussionRow | undefined> {
    const [row] = await db
      .update(discussions)
      .set(values)
      .where(eq(discussions.id, id))
      .returning();
    return row;
  },

  async delete(id: number): Promise<DiscussionRow | undefined> {
    const [row] = await db
      .delete(discussions)
      .where(eq(discussions.id, id))
      .returning();
    return row;
  },

  async upsertById(
    values: CreateDiscussionRow & { id: number },
  ): Promise<DiscussionRow | undefined> {
    const [row] = await db
      .insert(discussions)
      .values(values)
      .onConflictDoUpdate({
        target: discussions.id,
        set: values,
      })
      .returning();
    return row;
  },

  async getByBookId(params: SearchParams) {
    return searchEntities<DiscussionRow>(DiscussionEntity, params);
  },

  async getByUserId(userId: string): Promise<DiscussionRow[]> {
    return db.select().from(discussions).where(eq(discussions.userId, userId));
  },
};
